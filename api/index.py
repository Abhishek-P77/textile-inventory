from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from supabase import create_client, Client
import pandas as pd
from sklearn.linear_model import LinearRegression
from datetime import datetime, timedelta
import numpy as np
import stripe # Make sure to run: pip install stripe
import os
from dotenv import load_dotenv # Run: pip install python-dotenv

load_dotenv() # Loads the .env file

# --- 1. CONFIGURATION ---
# ⚠️ PASTE YOUR REAL KEYS HERE
supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_KEY")
stripe.api_key = os.getenv("STRIPE_SECRET_KEY")

# Connect to Supabase
try:
    supabase: Client = create_client(supabase_url, supabase_key)
except Exception as e:
    print(f"Error connecting to Supabase: {e}")

app = FastAPI()

# --- 2. SECURITY (CORS) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allows all origins (essential for localhost)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 3. DATA MODELS ---
class Material(BaseModel):
    name: str
    category: str
    current_stock: float
    image_url: Optional[str] = None

class ChatRequest(BaseModel):
    question: str
    role: str = "manager" # Default to manager if missing

class PaymentRequest(BaseModel):
    amount: int

# --- 4. API ENDPOINTS ---

@app.get("/")
def home():
    return {"status": "Textile360 Backend Online 🚀"}

# --- INVENTORY ENDPOINTS ---
@app.get("/api/materials")
def get_materials():
    try:
        response = supabase.table("materials").select("*").order("id").execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/materials")
def add_material(material: Material):
    try:
        response = supabase.table("materials").insert(material.dict()).execute()
        return {"message": "Added", "data": response.data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- AI ANALYTICS ENDPOINTS ---
@app.post("/api/seed/{material_id}")
def seed_history(material_id: int):
    # Generates fake transaction history for the charts
    existing = supabase.table("transactions").select("id").eq("material_id", material_id).limit(1).execute()
    if existing.data: return {"message": "History already exists"}
    
    fake_data = []
    today = datetime.now()
    for i in range(28): 
        qty = max(1, int(np.random.normal(15, 5)))
        fake_data.append({
            "material_id": material_id, 
            "type": "OUT", 
            "quantity": qty, 
            "created_at": (today - timedelta(days=i)).isoformat()
        })
    try:
        supabase.table("transactions").insert(fake_data).execute()
        return {"message": "Seeded"}
    except Exception as e:
        print(e)
        return {"message": "Error seeding"}

@app.get("/api/forecast/{material_id}")
def get_forecast(material_id: int):
    # Linear Regression to predict demand
    res = supabase.table("transactions").select("*").eq("material_id", material_id).eq("type", "OUT").execute()
    if not res.data or len(res.data) < 5: return {"predicted_7_day_demand": 0}
    
    df = pd.DataFrame(res.data)
    df['day_index'] = (pd.to_datetime(df['created_at']) - pd.to_datetime(df['created_at']).min()).dt.days
    
    model = LinearRegression().fit(df[['day_index']], df['quantity'])
    # Predict next 7 days sum
    pred = model.predict([[df['day_index'].max() + i] for i in range(1, 8)])
    return {"predicted_7_day_demand": max(0, int(sum(pred)))}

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

# --- SMART CHATBOT (ROLE AWARE) ---
@app.post("/api/chat")
def ai_chat(req: ChatRequest):
    q = req.question.lower()
    role = req.role.lower()
    
    try:
        data = supabase.table("materials").select("*").execute().data
    except:
        return {"answer": "I cannot access the database right now."}

    # 1. MANAGER (Full Access)
    if role == 'manager':
        if "low" in q:
            low = [m['name'] for m in data if m['current_stock'] < 50]
            if not low: return {"answer": "✅ No alerts. Inventory is optimized."}
            return {"answer": f"⚠️ Manager Alert: These items are critical: {', '.join(low[:5])}."}
        if "value" in q or "worth" in q:
            total = sum(m['current_stock'] for m in data) * 15 # Avg cost assumption
            return {"answer": f"💰 Total Inventory Valuation: ${total:,.2f}"}

    # 2. CUSTOMER (Sales Focus)
    if role == 'customer':
        if "low" in q: return {"answer": "We have plenty of stock available for you!"}
        if "price" in q: return {"answer": "🏷️ Pricing: Silk $25, Wool $15, Linen $12."}
        
        # Check specific item availability
        for item in data:
            if item['name'].lower() in q:
                if item['current_stock'] > 0: return {"answer": f"✨ Yes! {item['name']} is available. Add it to your cart!"}
                else: return {"answer": f"Sorry, {item['name']} is currently out of stock."}

    # 3. GENERIC FALLBACK
    if "hello" in q: return {"answer": f"Hello {role.capitalize()}! How can I help you with inventory?"}
    if "total" in q: return {"answer": f"We currently have {sum(m['current_stock'] for m in data)} units across all categories."}
    
    return {"answer": "I can help with stock levels, pricing, or alerts. Try asking 'What is low on stock?'"}

# --- STRIPE PAYMENTS ---
@app.post("/api/create-payment-intent")
def create_payment(req: PaymentRequest):
    try:
        # Create a PaymentIntent with the order amount and currency
        intent = stripe.PaymentIntent.create(
            amount=req.amount,
            currency='usd',
            automatic_payment_methods={'enabled': True},
        )
        return {"clientSecret": intent.client_secret}
    except Exception as e:
        # If Stripe key is missing or invalid, return error
        print(f"Stripe Error: {e}")
        raise HTTPException(status_code=400, detail=str(e))