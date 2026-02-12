from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from supabase import create_client, Client
from datetime import datetime, timedelta
import os
import random # Replaces numpy for random numbers
import stripe
from dotenv import load_dotenv

load_dotenv()

# --- CONFIGURATION ---
supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_KEY")
stripe.api_key = os.getenv("STRIPE_SECRET_KEY")

try:
    supabase: Client = create_client(supabase_url, supabase_key)
except Exception as e:
    print(f"Error connecting to Supabase: {e}")

app = FastAPI()

# --- HELPER: Pure Python Linear Regression (No heavy libraries!) ---
def calculate_trend(dates, quantities):
    # Convert dates to day numbers (0, 1, 2...)
    if not dates: return 0
    start_date = dates[0]
    x = [(d - start_date).days for d in dates]
    y = quantities
    n = len(x)
    
    if n < 2: return sum(y) / n if n > 0 else 0 # Return average if not enough data
    
    # Calculate Sums
    sum_x = sum(x)
    sum_y = sum(y)
    sum_xy = sum(xi * yi for xi, yi in zip(x, y))
    sum_xx = sum(xi * xi for xi in x)
    
    # Calculate Slope (m)
    denominator = (n * sum_xx - sum_x**2)
    if denominator == 0: return 0
    m = (n * sum_xy - sum_x * sum_y) / denominator
    
    # Calculate Intercept (b)
    b = (sum_y - m * sum_x) / n
    
    # Predict next 7 days
    last_day = x[-1]
    prediction_sum = 0
    for i in range(1, 8):
        future_day = last_day + i
        predicted_val = m * future_day + b
        prediction_sum += max(0, predicted_val) # Prevent negative numbers
        
    return int(prediction_sum)

# --- MODELS ---
class Material(BaseModel):
    name: str
    category: str
    current_stock: float
    image_url: Optional[str] = None

class ChatRequest(BaseModel):
    question: str
    role: str = "manager"

class PaymentRequest(BaseModel):
    amount: int

# --- ENDPOINTS ---
@app.get("/")
def home():
    return {"status": "Textile360 Lite Backend Online 🚀"}

@app.get("/api/materials")
def get_materials():
    response = supabase.table("materials").select("*").order("id").execute()
    return response.data

@app.post("/api/materials")
def add_material(material: Material):
    response = supabase.table("materials").insert(material.dict()).execute()
    return {"message": "Added", "data": response.data}

@app.post("/api/seed/{material_id}")
def seed_history(material_id: int):
    # Generates fake transaction history
    existing = supabase.table("transactions").select("id").eq("material_id", material_id).limit(1).execute()
    if existing.data: return {"message": "History already exists"}
    
    fake_data = []
    today = datetime.now()
    for i in range(28): 
        # Pure python random logic
        qty = max(1, int(random.gauss(15, 5))) 
        fake_data.append({
            "material_id": material_id, 
            "type": "OUT", 
            "quantity": qty, 
            "created_at": (today - timedelta(days=i)).isoformat()
        })
    supabase.table("transactions").insert(fake_data).execute()
    return {"message": "Seeded"}

@app.get("/api/forecast/{material_id}")
def get_forecast(material_id: int):
    # Fetch data
    res = supabase.table("transactions").select("*").eq("material_id", material_id).eq("type", "OUT").execute()
    if not res.data or len(res.data) < 5: return {"predicted_7_day_demand": 0}
    
    # Sort data by date
    data = sorted(res.data, key=lambda x: x['created_at'])
    
    # Extract dates and quantities
    dates = [datetime.fromisoformat(item['created_at'].replace('Z', '')) for item in data]
    quantities = [item['quantity'] for item in data]
    
    # Run our lightweight Math helper
    prediction = calculate_trend(dates, quantities)
    
    return {"predicted_7_day_demand": prediction}

@app.get("/api/advice/{material_id}")
def get_advice(material_id: int):
    mat = supabase.table("materials").select("*").eq("id", material_id).execute().data
    if not mat: return {"advice": "Item not found"}
    item = mat[0]
    
    tx = supabase.table("transactions").select("*").eq("material_id", material_id).eq("type", "OUT").execute().data
    if not tx: return {"advice": "Not enough data to advise."}
    
    avg_daily = sum(t['quantity'] for t in tx) / len(tx)
    days_left = int(item['current_stock'] / avg_daily) if avg_daily > 0 else 99
    
    if days_left < 7: return {"advice": f"⚠️ Critical: Stock runs out in {days_left} days."}
    return {"advice": f"Healthy: {days_left} days of supply remaining."}

@app.post("/api/chat")
def ai_chat(req: ChatRequest):
    q = req.question.lower()
    role = req.role.lower()
    
    try:
        data = supabase.table("materials").select("*").execute().data
    except:
        return {"answer": "I cannot access the database right now."}

    if role == 'manager':
        if "low" in q:
            low = [m['name'] for m in data if m['current_stock'] < 50]
            if not low: return {"answer": "✅ No alerts. Inventory is optimized."}
            return {"answer": f"⚠️ Manager Alert: These items are critical: {', '.join(low[:5])}."}
        if "value" in q or "worth" in q:
            total = sum(m['current_stock'] for m in data) * 15 
            return {"answer": f"💰 Total Inventory Valuation: ${total:,.2f}"}

    if role == 'customer':
        if "low" in q: return {"answer": "We have plenty of stock available for you!"}
        if "price" in q: return {"answer": "🏷️ Pricing: Silk $25, Wool $15, Linen $12."}
        for item in data:
            if item['name'].lower() in q:
                if item['current_stock'] > 0: return {"answer": f"✨ Yes! {item['name']} is available. Add it to your cart!"}
                else: return {"answer": f"Sorry, {item['name']} is currently out of stock."}

    if "hello" in q: return {"answer": f"Hello {role.capitalize()}! How can I help you with inventory?"}
    
    return {"answer": "I can help with stock levels, pricing, or alerts. Try asking 'What is low on stock?'"}

@app.post("/api/create-payment-intent")
def create_payment(req: PaymentRequest):
    try:
        intent = stripe.PaymentIntent.create(
            amount=req.amount,
            currency='usd',
            automatic_payment_methods={'enabled': True},
        )
        return {"clientSecret": intent.client_secret}
    except Exception as e:
        print(f"Stripe Error: {e}")
        raise HTTPException(status_code=400, detail=str(e))