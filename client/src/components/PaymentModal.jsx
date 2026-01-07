import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';

// ⚠️ PASTE YOUR STRIPE PUBLIC KEY HERE (starts with pk_test_...)
const stripePromise = loadStripe("pk_test_51SmsrCCkf7oMICQyrjlhaUZoamNSOZHSNZ4lZEjIsqdjciXyyL1f6m7aMAI7cpibYARWeuS8IBmdB3ljmWDLfqoL00wR4o6VLd");

function CheckoutForm({ amount, onSuccess, onClose }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);
    const { error: submitError } = await elements.submit();
    if (submitError) { setError(submitError.message); setLoading(false); return; }

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.href }, // In a real app, this redirects
      redirect: "if_required" // Keeps user on page if successful
    });

    if (error) setError(error.message);
    else onSuccess();
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-indigo-50 p-4 rounded-xl text-center mb-4">
        <p className="text-sm text-indigo-600 font-medium">Total to Pay</p>
        <p className="text-3xl font-bold text-indigo-900">${(amount / 100).toFixed(2)}</p>
      </div>
      <PaymentElement />
      {error && <div className="text-red-500 text-sm mt-2">{error}</div>}
      <button disabled={!stripe || loading} className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 disabled:opacity-50 flex justify-center">
        {loading ? <Loader2 className="animate-spin" /> : 'Pay Now'}
      </button>
      <button type="button" onClick={onClose} className="w-full py-2 text-slate-500 font-medium hover:text-slate-800">Cancel</button>
    </form>
  );
}

export default function PaymentModal({ amount, onSuccess, onClose, darkMode }) {
  const [clientSecret, setClientSecret] = useState('');

  useEffect(() => {
    // Call our Python Backend to get the secret
    fetch("http://127.0.0.1:8000/api/create-payment-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: Math.round(amount * 100) }), // Convert to cents
    })
      .then((res) => res.json())
      .then((data) => setClientSecret(data.clientSecret));
  }, [amount]);

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-[60] animate-in fade-in">
      <div className={`w-full max-w-md p-6 rounded-3xl shadow-2xl ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white'}`}>
        <div className="flex justify-between items-center mb-6">
          <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Secure Checkout</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-500"><X size={20}/></button>
        </div>
        {clientSecret ? (
          <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: darkMode ? 'night' : 'stripe' } }}>
            <CheckoutForm amount={amount * 100} onSuccess={onSuccess} onClose={onClose} />
          </Elements>
        ) : (
          <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-indigo-500" size={32}/></div>
        )}
      </div>
    </div>
  );
}