# Textile360 - AI-Powered Enterprise Inventory System (v2.0)

Textile360 is a modern, full-stack inventory operating system designed for the textile industry. It features role-based security, AI demand forecasting, real-time alerts, and secure payment processing.

## 🚀 Features

* **🧠 AI Forecasting:** Uses Linear Regression (Scikit-Learn) to predict future stock demand based on transaction history.
* **🛡️ Role-Based Access:** Distinct dashboards for **Managers** (Full Access), **Suppliers** (Restock Focus), and **Customers** (E-commerce).
* **💳 Secure Payments:** Integrated Stripe payment gateway for seamless checkout.
* **⚡ Real-Time Sync:** Instant inventory updates and notifications using Supabase Realtime.
* **💬 AI Assistant:** Context-aware chatbot that answers questions about stock levels, pricing, and alerts.
* **📊 Analytics:** Interactive charts for stock distribution and health monitoring.

## 🛠️ Tech Stack

* **Frontend:** React (Vite), Tailwind CSS, Recharts, Framer Motion, Lucide Icons.
* **Backend:** Python (FastAPI), Pandas, Scikit-Learn, Stripe API.
* **Database:** Supabase (PostgreSQL + Realtime).
* **Deployment:** Vercel (Frontend) & Render (Backend).

## ⚙️ Setup & Installation

1.  **Clone the repository**
    ```bash
    git clone [https://github.com/YOUR_USERNAME/textile-inventory.git](https://github.com/YOUR_USERNAME/textile-inventory.git)
    cd textile-inventory
    ```

2.  **Backend Setup (Python)**
    ```bash
    cd api
    python -m venv venv
    source venv/bin/activate  # On Windows: venv\Scripts\activate
    pip install -r requirements.txt
    python -m uvicorn index:app --reload
    ```

3.  **Frontend Setup (React)**
    ```bash
    cd client
    npm install
    npm run dev
    ```

## 🔐 Environment Variables

To run this project, you will need to add the following environment variables to your `.env` files.

**Backend (`api/.env`):**

SUPABASE_URL=your_supabase_url 
SUPABASE_KEY=your_supabase_key
STRIPE_SECRET_KEY=your_stripe_secret_key

**Frontend (`client/.env`):**

VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_KEY=your_supabase_key
VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key 
VITE_API_URL=http://127.0.0.1:8000

## 🌍 Live Demo
[Insert your Vercel Link Here after deployment]