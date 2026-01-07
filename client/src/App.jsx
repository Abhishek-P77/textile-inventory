import { useState, useEffect, useRef } from 'react'
import { createClient } from '@supabase/supabase-js'
import { jsPDF } from "jspdf"
import autoTable from 'jspdf-autotable'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { LayoutDashboard, Package, TrendingUp, AlertTriangle, Search, Plus, X, Settings, LogOut, User, Mail, Lock, Loader2, Menu, ShoppingCart, Truck, Users, CheckCircle, Info, ShoppingBag, BarChart3, ChevronRight, ArrowRight, Download, CreditCard, Calendar, FileText, Image as ImageIcon, Trash2, Edit, Pencil, Moon, Sun, Shield, Zap, ArrowLeft, Globe, Sparkles, Bell, MessageSquare, Send, Clock, Bot } from 'lucide-react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'

// --- 1. CONFIGURATION (MUST BE HERE, OUTSIDE ANY FUNCTION) ---
// We use 'import.meta.env' to read the variables you set in Vercel
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY
const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY
const API_URL = import.meta.env.VITE_API_URL

// Initialize Clients GLOBALLY so all pages can see them
const supabase = createClient(supabaseUrl, supabaseKey)
const stripePromise = loadStripe(stripePublicKey)

// --- 2. MAIN COMPONENT ---
function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showLogin, setShowLogin] = useState(false) 

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => { setSession(session); setLoading(false) })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => { setSession(session); setLoading(false) })
    return () => subscription.unsubscribe()
  }, [])

  if (loading) return <div className="h-screen flex items-center justify-center bg-slate-950 text-indigo-500"><Loader2 className="animate-spin" size={40}/></div>

  if (!session) {
    if (showLogin) return <AuthPage onBack={() => setShowLogin(false)} />
    return <LandingPage onGetStarted={() => setShowLogin(true)} />
  }

  return <DashboardLayout key={session.user.id} session={session} />
}

// --- 3. LANDING PAGE (FIXED LOGO & UI) ---
function LandingPage({ onGetStarted }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-indigo-500/30 selection:text-indigo-200 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-transparent to-slate-950"></div>
      
      {/* FIXED NAVBAR: Added flex-shrink-0 to prevent logo squishing */}
      <nav className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex-shrink-0 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Package size={22} className="text-white"/>
          </div>
          <span className="text-xl font-bold tracking-tight text-white whitespace-nowrap">Textile360</span>
        </div>
        <div className="flex gap-4">
          <button onClick={onGetStarted} className="px-5 py-2 text-sm font-medium text-slate-400 hover:text-white transition">Log In</button>
          <button onClick={onGetStarted} className="px-6 py-2.5 text-sm font-bold bg-white text-slate-950 rounded-full hover:bg-indigo-50 transition shadow-xl shadow-indigo-500/10 active:scale-95">Get Started</button>
        </div>
      </nav>

      <div className="relative z-10 max-w-5xl mx-auto px-6 pt-16 sm:pt-24 pb-32 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/50 border border-slate-800 backdrop-blur-md text-indigo-300 text-xs font-medium mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 shadow-sm"><Sparkles size={12} className="text-amber-400"/> <span className="font-semibold text-slate-200">v2.0 Released</span> <span className="w-1 h-1 rounded-full bg-slate-600 mx-1"></span> AI & Role-Based Security</div>
        <h1 className="text-4xl sm:text-6xl md:text-8xl font-extrabold tracking-tight mb-8 leading-tight animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">Inventory <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-indigo-300 animate-gradient-x">Reimagined.</span></h1>
        <p className="text-lg md:text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">The all-in-one platform for modern textile businesses. Track stock, predict demand with AI, and manage orders—all in a stunning, real-time dashboard.</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300"><button onClick={onGetStarted} className="px-10 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-2xl font-bold text-lg transition shadow-2xl shadow-indigo-900/40 flex items-center justify-center gap-2 active:scale-95">Start Free Trial <ArrowRight size={20}/></button><button onClick={onGetStarted} className="px-10 py-4 bg-slate-900/50 hover:bg-slate-800 text-white rounded-2xl font-bold text-lg transition border border-slate-800 backdrop-blur-md">Live Demo</button></div>
      </div>

      <div className="relative z-10 bg-slate-950/50 backdrop-blur-sm border-t border-slate-900/50 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-slate-900/40 border border-slate-800/60 hover:border-indigo-500/30 hover:bg-slate-900/60 transition duration-500 group"><div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 mb-6 group-hover:scale-110 transition-transform"><TrendingUp size={28}/></div><h3 className="text-xl font-bold mb-3 text-slate-100">Smart Forecasting</h3><p className="text-slate-400 leading-relaxed text-sm">Our v2.0 AI engine analyzes sales history to predict future demand.</p></div>
            <div className="p-8 rounded-3xl bg-slate-900/40 border border-slate-800/60 hover:border-emerald-500/30 hover:bg-slate-900/60 transition duration-500 group"><div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-400 mb-6 group-hover:scale-110 transition-transform"><Shield size={28}/></div><h3 className="text-xl font-bold mb-3 text-slate-100">Role-Based Access</h3><p className="text-slate-400 leading-relaxed text-sm">Secure workspaces for Managers, Suppliers, and Customers.</p></div>
            <div className="p-8 rounded-3xl bg-slate-900/40 border border-slate-800/60 hover:border-purple-500/30 hover:bg-slate-900/60 transition duration-500 group"><div className="w-14 h-14 bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-400 mb-6 group-hover:scale-110 transition-transform"><Zap size={28}/></div><h3 className="text-xl font-bold mb-3 text-slate-100">Real-time & Chat</h3><p className="text-slate-400 leading-relaxed text-sm">Instant notifications and an intelligent AI Assistant.</p></div>
          </div>
        </div>
      </div>
    </div>
  )
}

// --- 4. AUTH PAGE (FIXED) ---
function AuthPage({ onBack }) {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState('manager') 
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleAuth = async (e) => {
    e.preventDefault(); setLoading(true); setError(null)
    try {
      if (isLogin) { 
        // ⚠️ Uses the GLOBAL supabase client
        const { error } = await supabase.auth.signInWithPassword({ email, password }); 
        if (error) throw error 
      } else { 
        const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName, role: role } } }); 
        if (error) throw error; 
        alert("Account created! Please Log In.") 
        setIsLogin(true)
      }
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans">
      <div className="hidden lg:flex w-1/2 bg-slate-950 text-white flex-col justify-center p-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="relative z-10">
          <button onClick={onBack} className="absolute top-10 left-10 text-slate-400 hover:text-white flex items-center gap-2 text-sm font-medium transition"><ArrowLeft size={16}/> Back to Home</button>
          <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-2xl flex items-center justify-center mb-8 shadow-xl shadow-indigo-900/20"><Package size={32} /></div>
          <h1 className="text-5xl font-bold mb-6 tracking-tight text-white leading-tight">Master Your <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Supply Chain.</span></h1>
        </div>
      </div>
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 bg-white relative">
        <button onClick={onBack} className="absolute top-6 left-6 lg:hidden text-slate-400 hover:text-slate-800"><ArrowLeft size={24}/></button>
        <div className="max-w-md w-full">
          <div className="mb-10"><h2 className="text-3xl font-bold mb-2 text-slate-900">{isLogin ? 'Welcome Back' : 'Create Account'}</h2><p className="text-slate-500">{isLogin ? 'Enter your credentials.' : 'Get started today.'}</p></div>
          {error && <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl mb-6 text-sm flex items-center gap-3"><AlertTriangle size={18}/> {error}</div>}
          <form onSubmit={handleAuth} className="space-y-5">
            {!isLogin && <><input type="text" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} /><select value={role} onChange={(e) => setRole(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"><option value="manager">Inventory Manager</option><option value="supplier">Supplier</option><option value="customer">Customer</option></select></>}
            <input type="email" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button disabled={loading} className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg active:scale-95 disabled:opacity-70">{loading ? <Loader2 className="animate-spin mx-auto"/> : (isLogin ? 'Sign In' : 'Create Account')}</button>
          </form>
          <div className="mt-8 text-center text-sm"><span className="text-slate-500">{isLogin ? "New to Textile360?" : "Already have an account?"}</span><button onClick={() => setIsLogin(!isLogin)} className="ml-2 text-indigo-600 font-bold hover:text-indigo-800 transition-colors">{isLogin ? 'Create Account' : 'Sign In'}</button></div>
        </div>
      </div>
    </div>
  )
}

// --- 5. DASHBOARD LAYOUT (FULL FEATURES) ---
function DashboardLayout({ session }) {
  const [materials, setMaterials] = useState([])
  const [myOrders, setMyOrders] = useState([])
  const [cart, setCart] = useState([])
  const [notifications, setNotifications] = useState([])
  const [aiResult, setAiResult] = useState(null)
  
  const [showNotifications, setShowNotifications] = useState(false)
  const [showCartModal, setShowCartModal] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showRestockModal, setShowRestockModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showAIModal, setShowAIModal] = useState(false)
  const [showBuyModal, setShowBuyModal] = useState(false)
  
  const [activeTab, setActiveTab] = useState('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [settingsMsg, setSettingsMsg] = useState('')

  const [restockItem, setRestockItem] = useState(null)
  const [restockAmount, setRestockAmount] = useState(100)
  const [editingItem, setEditingItem] = useState(null)
  const [editFormData, setEditFormData] = useState({ name: '', category: 'Cotton', current_stock: 0 })
  const [imageFile, setImageFile] = useState(null)
  const [editImageFile, setEditImageFile] = useState(null)
  const [formData, setFormData] = useState({ name: '', category: 'Cotton', current_stock: 0 })
  const [buyItem, setBuyItem] = useState(null)
  const [buyAmount, setBuyAmount] = useState(1)
  const [checkoutStep, setCheckoutStep] = useState(1)
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)

  const userRole = session.user.user_metadata?.role || 'manager'
  const userEmail = session.user.email
  const userInitial = session.user.user_metadata?.full_name?.charAt(0).toUpperCase() || 'U'
  const userName = session.user.user_metadata?.full_name || 'User'

  useEffect(() => { const savedTheme = localStorage.getItem('theme'); if (savedTheme === 'dark') setDarkMode(true) }, [])
  const toggleTheme = () => { const newTheme = !darkMode; setDarkMode(newTheme); localStorage.setItem('theme', newTheme ? 'dark' : 'light') }
  
  const theme = {
    bg: darkMode ? 'bg-slate-950' : 'bg-slate-50',
    text: darkMode ? 'text-slate-100' : 'text-slate-800',
    textSub: darkMode ? 'text-slate-400' : 'text-slate-500',
    card: darkMode ? 'bg-slate-900/60 border-slate-800/60 backdrop-blur-xl' : 'bg-white border-slate-100',
    input: darkMode ? 'bg-slate-900/50 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800',
    tableHeader: darkMode ? 'bg-slate-900/40 text-slate-400' : 'bg-slate-50 text-slate-500'
  }

  const fetchMaterials = async () => { try { const res = await fetch(`${API_URL}/api/materials`); setMaterials(await res.json()) } catch (err) { console.error(err) } }
  const fetchOrders = async () => { const { data } = await supabase.from('orders').select('*').eq('user_email', userEmail).order('created_at', { ascending: false }); if (data) setMyOrders(data) }
  const fetchNotifications = async () => { const { data } = await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(10); if (data) setNotifications(data) }

  useEffect(() => { 
    fetchMaterials(); 
    if (userRole === 'customer') fetchOrders()
    fetchNotifications()
    const channel = supabase.channel('realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications' }, (payload) => setNotifications(prev => [payload.new, ...prev]))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, () => { fetchMaterials(); if(userRole==='manager') fetchNotifications() })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  const filteredMaterials = materials.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.category.toLowerCase().includes(searchQuery.toLowerCase()))
  const totalStock = materials.reduce((sum, item) => sum + item.current_stock, 0)
  const lowStockItems = materials.filter(item => item.current_stock < 50).length
  const getPrice = (cat) => { switch(cat) { case 'Silk': return 25; case 'Wool': return 15; case 'Linen': return 12; default: return 8; } }
  const calculateCartTotal = () => cart.reduce((sum, item) => sum + (getPrice(item.category) * item.quantity), 0).toFixed(2)
  const pieChartData = [{ name: 'In Stock', value: materials.filter(i => i.current_stock >= 50).length }, { name: 'Low Stock', value: lowStockItems }, { name: 'Out of Stock', value: materials.filter(i => i.current_stock === 0).length }]
  const barChartData = Object.entries(materials.reduce((acc, item) => { acc[item.category] = (acc[item.category] || 0) + item.current_stock; return acc }, {})).map(([name, value]) => ({ name, value }))
  const COLORS = ['#10B981', '#F59E0B', '#EF4444']; 

  const addToCart = (item) => { const existing = cart.find(c => c.id === item.id); if (existing) { if (existing.quantity + 1 > item.current_stock) return; setCart(cart.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c)) } else { setCart([...cart, { ...item, quantity: 1 }]) } }
  const removeFromCart = (itemId) => setCart(cart.filter(c => c.id !== itemId))
  const updateCartQty = (itemId, newQty, maxStock) => { if (newQty < 1 || newQty > maxStock) return; setCart(cart.map(c => c.id === itemId ? { ...c, quantity: newQty } : c)) }
  
  const handlePaymentSuccess = async () => {
    setShowPaymentModal(false); setShowCartModal(false); setCart([])
    for (const item of cart) {
        await supabase.from('materials').update({ current_stock: item.current_stock - item.quantity }).eq('id', item.id)
        await supabase.from('orders').insert([{ user_email: userEmail, item_name: item.name, category: item.category, quantity: item.quantity, status: 'Paid', date: new Date().toLocaleDateString() }])
        await supabase.from('notifications').insert([{ message: `New Order: ${item.quantity}x ${item.name}`, type: 'info' }])
    }
    fetchMaterials(); fetchOrders(); alert("Order Placed Successfully!")
  }

  const handleImageUpload = async (file) => { if (!file) return null; const fileName = `${Date.now()}-${file.name}`; const { data, error } = await supabase.storage.from('images').upload(fileName, file); if (error) return null; const { data: { publicUrl } } = supabase.storage.from('images').getPublicUrl(fileName); return publicUrl }
  const handleSubmit = async (e) => { e.preventDefault(); setIsUploading(true); let imageUrl = null; if (imageFile) imageUrl = await handleImageUpload(imageFile); await fetch(`${API_URL}/api/materials`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, image_url: imageUrl }) }); fetchMaterials(); setFormData({ name: '', category: 'Cotton', current_stock: 0 }); setImageFile(null); setIsUploading(false); setActiveTab('inventory') }
  const handleUpdateItem = async (e) => { e.preventDefault(); setIsUploading(true); let imageUrl = editingItem.image_url; if (editImageFile) imageUrl = await handleImageUpload(editImageFile); await supabase.from('materials').update({ ...editFormData, image_url: imageUrl }).eq('id', editingItem.id); fetchMaterials(); setShowEditModal(false); setIsUploading(false) }
  const handleAnalyze = async (id) => { setLoading(true); setAiResult(null); setShowAIModal(true); try { await fetch(`${API_URL}/api/seed/${id}`, { method: 'POST' }); const res = await fetch(`${API_URL}/api/forecast/${id}`); const data = await res.json(); const adv = await fetch(`${API_URL}/api/advice/${id}`); const advData = await adv.json(); setAiResult({ ...data, advice: advData.advice }) } catch { } finally { setLoading(false) } }
  const handleExport = () => { const headers = ["ID", "Name", "Category", "Stock"]; const rows = materials.map(item => [item.id, item.name, item.category, item.current_stock]); const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n"); const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csvContent], { type: 'text/csv' })); link.download = "inventory.csv"; link.click() }
  const generateInvoice = (order) => { try { const doc = new jsPDF(); doc.text(`Invoice #${order.id}`, 20, 20); doc.text(`Item: ${order.item_name}`, 20, 30); doc.text(`Total: $${(getPrice(order.category) * order.quantity).toFixed(2)}`, 20, 40); doc.save(`invoice_${order.id}.pdf`) } catch (err) { alert("Failed PDF") } }
  const handleConfirmRestock = async (e) => { e.preventDefault(); if (!restockItem) return; const amount = parseInt(restockAmount); if (isNaN(amount) || amount <= 0) return; const newStock = restockItem.current_stock + amount; await supabase.from('materials').update({ current_stock: newStock }).eq('id', restockItem.id); await fetchMaterials(); setShowRestockModal(false) }
  const handleSignOut = async () => await supabase.auth.signOut()
  const handleUpdateProfile = async (e) => { e.preventDefault(); const { error } = await supabase.auth.updateUser({ data: { full_name: e.target.fullName.value } }); setSettingsMsg(error ? error.message : "Profile Updated") }
  const handleUpdatePassword = async (e) => { e.preventDefault(); const { error } = await supabase.auth.updateUser({ password: e.target.password.value }); setSettingsMsg(error ? error.message : "Password Updated") }
  
  const openBuyModal = (item) => { setBuyItem(item); setBuyAmount(1); setCheckoutStep(1); setIsProcessingPayment(false); setShowBuyModal(true) }
  const handleProceedToPayment = (e) => { e.preventDefault(); if (buyAmount > buyItem.current_stock) return; setCheckoutStep(2); }
  const handleFinalPayment = async (e) => { e.preventDefault(); setIsProcessingPayment(true); setTimeout(async () => { const newStock = buyItem.current_stock - parseInt(buyAmount); await supabase.from('materials').update({ current_stock: newStock }).eq('id', buyItem.id); await supabase.from('orders').insert([{ user_email: userEmail, item_name: buyItem.name, category: buyItem.category, quantity: parseInt(buyAmount), date: new Date().toLocaleDateString(), status: 'Paid' }]); fetchMaterials(); fetchOrders(); setShowBuyModal(false); setIsProcessingPayment(false); alert("Paid!") }, 1500) }

  return (
    <div className={`flex h-screen font-sans overflow-hidden transition-colors duration-300 ${theme.bg} ${theme.text}`}>
      <div className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col border-r ${theme.sidebar}`}>
        <div className="p-6 flex items-center justify-between"><div className="flex items-center gap-3"><div className="w-8 h-8 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-500/30"><Package size={20}/></div><span className="text-xl font-bold tracking-tight">Textile360</span></div><button onClick={() => setMobileMenuOpen(false)} className={`md:hidden ${theme.textSub} hover:text-white`}><X size={24}/></button></div>
        <div className="px-6 mb-6"><div className={`rounded-xl p-3 border ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-100 border-slate-200'}`}><p className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${theme.textSub}`}>Current Workspace</p><div className="flex items-center gap-2 text-indigo-500 font-bold capitalize"><CheckCircle size={14}/> {userRole}</div></div></div>
        <nav className="flex-1 px-4 space-y-1">{[{ id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' }, { id: 'inventory', icon: userRole === 'customer' ? ShoppingCart : Package, label: userRole === 'customer' ? 'Product Catalog' : 'Inventory' }, ...(userRole === 'manager' ? [{ id: 'analytics', icon: TrendingUp, label: 'Analytics' }] : []), ...(userRole === 'customer' ? [{ id: 'orders', icon: ShoppingBag, label: 'My Orders' }] : [])].map((item) => (<button key={item.id} onClick={() => {setActiveTab(item.id); setMobileMenuOpen(false)}} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : `${theme.textSub} hover:bg-slate-800/5 hover:text-indigo-500`}`}><item.icon size={20} className={activeTab === item.id ? 'text-white' : 'opacity-70 group-hover:opacity-100'}/> <span className="font-medium">{item.label}</span>{activeTab === item.id && <ChevronRight size={16} className="ml-auto opacity-50"/>}</button>))}</nav>
        <div className="p-4 border-t border-slate-200/10 mt-auto space-y-2"><button onClick={toggleTheme} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${theme.textSub} hover:bg-slate-800/5 hover:text-indigo-500`}>{darkMode ? <Sun size={20} className="text-amber-400"/> : <Moon size={20}/>} <span className="font-medium">{darkMode ? "Light Mode" : "Dark Mode"}</span></button><button onClick={() => {setActiveTab('settings'); setMobileMenuOpen(false)}} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-slate-200/50 text-indigo-600 font-semibold' : `${theme.textSub} hover:bg-slate-800/5 hover:text-indigo-500`}`}><Settings size={20}/> <span className="font-medium">Settings</span></button></div>
      </div>

      <main className="flex-1 overflow-y-auto w-full relative" onClick={() => setShowNotifications(false)}>
        <header className={`sticky top-0 z-30 px-6 py-4 flex justify-between items-center backdrop-blur-xl border-b ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
           <div className="flex items-center gap-4"><button onClick={() => setMobileMenuOpen(true)} className="md:hidden"><Menu/></button><h1 className="text-xl font-bold capitalize">{activeTab}</h1></div>
           <div className="flex items-center gap-4">
             <div className="relative"><button onClick={(e) => { e.stopPropagation(); setShowNotifications(!showNotifications) }} className="relative p-2"><Bell size={20}/>{notifications.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>}</button>{showNotifications && (<div className={`absolute right-0 mt-3 w-80 rounded-2xl shadow-xl border overflow-hidden z-50 ${theme.card}`}><div className={`p-4 border-b flex justify-between items-center ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}><span className="font-bold text-sm">Notifications</span><button onClick={() => setNotifications([])} className="text-xs text-indigo-500">Clear</button></div><div className="max-h-64 overflow-y-auto p-2 text-sm space-y-1">{notifications.length === 0 ? <p className="p-4 text-center text-slate-500">No alerts</p> : notifications.map((n,i) => <div key={i} className={`p-3 rounded-lg ${darkMode?'hover:bg-slate-800':'hover:bg-slate-50'}`}>{n.message}</div>)}</div></div>)}</div>
             {userRole === 'customer' && <button onClick={() => setShowCartModal(true)} className="relative p-2"><ShoppingCart size={20}/>{cart.length > 0 && <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">{cart.length}</span>}</button>}
             <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">{userInitial}</div>
           </div>
        </header>

        <div className="p-6 md:p-8">
           {activeTab === 'dashboard' && (
             <div className="space-y-8 animate-in fade-in">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div className={`p-6 rounded-3xl border shadow-sm ${theme.card}`}><div className="flex justify-between items-center mb-4"><div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl"><Package/></div><span className="text-xs font-bold px-2 py-1 rounded bg-slate-100 text-slate-500">TOTAL</span></div><h3 className="text-3xl font-bold">{materials.length}</h3><p className={theme.textSub}>Products</p></div>
                 {userRole === 'manager' && <><div className={`p-6 rounded-3xl border shadow-sm ${theme.card}`}><div className="flex justify-between items-center mb-4"><div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl"><TrendingUp/></div><span className="text-xs font-bold px-2 py-1 rounded bg-slate-100 text-slate-500">STOCK</span></div><h3 className="text-3xl font-bold">{totalStock}</h3><p className={theme.textSub}>Total Units</p></div><div className={`p-6 rounded-3xl border shadow-sm ${theme.card}`}><div className="flex justify-between items-center mb-4"><div className="p-3 bg-rose-500/10 text-rose-500 rounded-xl"><AlertTriangle/></div><span className="text-xs font-bold px-2 py-1 rounded bg-slate-100 text-slate-500">ALERT</span></div><h3 className="text-3xl font-bold">{lowStockItems}</h3><p className={theme.textSub}>Low Stock Items</p></div></>}
                 {userRole === 'customer' && <div className={`p-6 rounded-3xl border shadow-sm ${theme.card}`}><div className="flex justify-between items-center mb-4"><div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl"><ShoppingBag/></div></div><h3 className="text-3xl font-bold">{myOrders.length}</h3><p className={theme.textSub}>My Orders</p></div>}
               </div>
               {userRole === 'manager' && <div className={`p-6 rounded-3xl border shadow-sm ${theme.card}`}><h3 className="font-bold text-xl mb-6 flex items-center gap-2"><Plus className="bg-indigo-100 text-indigo-600 rounded-lg p-1" size={28}/> Quick Add Inventory</h3><form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-end"><div className="flex-1 w-full"><label className="text-xs font-bold ml-1 mb-1 block opacity-50">NAME</label><input className={`w-full p-3 rounded-xl border outline-none ${theme.input}`} placeholder="e.g. Silk Fabric" value={formData.name} onChange={e=>setFormData({...formData, name:e.target.value})} required/></div><div className="w-full md:w-48"><label className="text-xs font-bold ml-1 mb-1 block opacity-50">CATEGORY</label><select className={`w-full p-3 rounded-xl border outline-none ${theme.input}`} value={formData.category} onChange={e=>setFormData({...formData, category:e.target.value})}><option>Cotton</option><option>Silk</option><option>Wool</option><option>Polyester</option><option>Linen</option></select></div><div className="w-full md:w-32"><label className="text-xs font-bold ml-1 mb-1 block opacity-50">QTY</label><input type="number" className={`w-full p-3 rounded-xl border outline-none ${theme.input}`} placeholder="0" value={formData.current_stock} onChange={e=>setFormData({...formData, current_stock:e.target.value})}/></div><label className={`cursor-pointer p-3 border rounded-xl flex items-center gap-2 ${darkMode?'hover:bg-slate-800':'hover:bg-slate-100'}`}>{imageFile ? <CheckCircle className="text-green-500" size={20}/> : <ImageIcon size={20}/>}<input type="file" className="hidden" onChange={e=>setImageFile(e.target.files[0])}/></label><button disabled={isUploading} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-all active:scale-95">{isUploading ? <Loader2 className="animate-spin"/> : "Add Item"}</button></form></div>}
             </div>
           )}

           {(activeTab === 'inventory' || activeTab === 'dashboard') && (
             <div className="mt-8 space-y-6">
                <div className={`flex justify-between items-center pb-4 border-b ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}><h2 className="text-xl font-bold">{activeTab === 'dashboard' ? 'Recent Items' : (userRole === 'customer' ? 'Catalog' : 'Inventory List')}</h2>{userRole === 'manager' && <button onClick={handleExport} className="flex items-center gap-2 text-sm font-bold text-indigo-500 hover:bg-indigo-50 px-3 py-1 rounded-lg transition"><Download size={16}/> Export CSV</button>}</div>
                {userRole === 'customer' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{filteredMaterials.map(item => (<div key={item.id} className={`group rounded-3xl border overflow-hidden transition-all hover:shadow-xl ${theme.card}`}><div className="aspect-[4/3] bg-gray-100 relative">{item.image_url ? <img src={item.image_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"/> : <Package className="m-auto mt-12 text-gray-300" size={40}/>}<span className="absolute top-2 right-2 bg-white/90 px-2 py-1 rounded-lg text-[10px] font-bold text-black shadow-sm uppercase tracking-wide">{item.current_stock > 0 ? 'In Stock' : 'Sold Out'}</span></div><div className="p-4"><div className="text-xs font-bold text-indigo-500 mb-1">{item.category}</div><h3 className="font-bold text-lg leading-tight mb-2">{item.name}</h3><div className="flex justify-between items-center pt-2 border-t border-gray-100/10"><span className="font-bold text-xl">${getPrice(item.category)}</span><button onClick={() => addToCart(item)} disabled={item.current_stock <= 0} className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center hover:bg-indigo-600 transition disabled:opacity-50"><Plus size={18}/></button></div></div></div>))}</div>
                ) : (
                    <div className={`rounded-2xl border overflow-hidden ${theme.card}`}><table className="w-full text-left"><thead className={`text-xs uppercase tracking-wider font-bold ${theme.tableHeader}`}><tr><th className="p-4">Product</th><th className="p-4">Category</th><th className="p-4">Stock</th><th className="p-4 text-right">Actions</th></tr></thead><tbody className={`divide-y ${darkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>{filteredMaterials.map(item => (<tr key={item.id} className={darkMode ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'}><td className="p-4 font-bold">{item.name}</td><td className="p-4"><span className="px-2 py-1 rounded text-xs border font-medium opacity-70">{item.category}</span></td><td className="p-4"><span className={item.current_stock < 50 ? "text-red-500 font-bold" : "font-bold"}>{item.current_stock}</span></td><td className="p-4 text-right flex justify-end gap-2"><button onClick={() => handleAnalyze(item.id)} className="p-2 hover:bg-indigo-50 text-indigo-600 rounded-lg"><TrendingUp size={16}/></button><button onClick={() => {setEditingItem(item); setEditFormData(item); setShowEditModal(true)}} className="p-2 hover:bg-slate-100 text-slate-500 rounded-lg"><Pencil size={16}/></button></td></tr>))}</tbody></table></div>
                )}
             </div>
           )}

           {activeTab === 'analytics' && (
             <div className="space-y-6 animate-in fade-in"><div className="grid grid-cols-1 lg:grid-cols-2 gap-6"><div className={`p-6 rounded-3xl border shadow-sm ${theme.card}`}><h3 className="font-bold mb-6 flex items-center gap-2"><BarChart3 className="text-indigo-500"/> Stock Distribution</h3><div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={barChartData}><XAxis dataKey="name"/><Tooltip/><Bar dataKey="value" fill="#6366f1" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></div><div className={`p-6 rounded-3xl border shadow-sm ${theme.card}`}><h3 className="font-bold mb-6 flex items-center gap-2"><TrendingUp className="text-emerald-500"/> Health Check</h3><div className="h-64"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieChartData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">{pieChartData.map((e,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div></div></div></div>
           )}

           {activeTab === 'orders' && (
             <div className="space-y-4 animate-in fade-in">{myOrders.map(order => (<div key={order.id} className={`p-6 rounded-3xl border shadow-sm flex justify-between items-center ${theme.card}`}><div><div className="text-xs font-bold opacity-50 mb-1">ORDER #{order.id} • {order.date}</div><h3 className="text-lg font-bold">{order.item_name} <span className="text-sm font-normal opacity-70">x{order.quantity}</span></h3><div className="mt-2 inline-flex items-center px-2 py-1 rounded text-xs font-bold bg-green-100 text-green-700"><CheckCircle size={12} className="mr-1"/> {order.status}</div></div><button onClick={() => generateInvoice(order)} className="flex items-center gap-2 text-sm font-bold text-indigo-600 hover:underline"><FileText size={16}/> Invoice</button></div>))}</div>
           )}

           {activeTab === 'settings' && (
             <div className={`max-w-2xl mx-auto rounded-3xl border p-8 space-y-8 ${theme.card}`}><h2 className="text-2xl font-bold">Profile Settings</h2><form onSubmit={handleUpdateProfile} className="space-y-4"><div><label className="text-xs font-bold opacity-50 block mb-1">DISPLAY NAME</label><input defaultValue={userName} name="fullName" className={`w-full p-3 rounded-xl border outline-none ${theme.input}`}/></div><button className="bg-black text-white px-6 py-2 rounded-xl font-bold text-sm">Save Profile</button></form><div className="border-t opacity-20"></div><form onSubmit={handleUpdatePassword} className="space-y-4"><div><label className="text-xs font-bold opacity-50 block mb-1">NEW PASSWORD</label><input type="password" name="password" className={`w-full p-3 rounded-xl border outline-none ${theme.input}`}/></div><button className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold text-sm">Update Password</button></form>{settingsMsg && <p className="text-green-500 font-bold text-sm text-center">{settingsMsg}</p>}<button onClick={handleSignOut} className="w-full p-3 text-red-500 hover:bg-red-50 rounded-xl font-bold text-sm mt-8">Sign Out</button></div>
           )}
        </div>
      </main>

      <ChatWidget API_URL={API_URL} userRole={userRole} darkMode={darkMode} />
      {showPaymentModal && <PaymentModal amount={calculateCartTotal()} onSuccess={handlePaymentSuccess} onClose={() => setShowPaymentModal(false)} darkMode={darkMode} />}
      {showCartModal && <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"><div className={`w-full max-w-md p-6 rounded-3xl shadow-2xl ${theme.card}`}><div className="flex justify-between items-center mb-6"><h3 className="text-xl font-bold">Your Cart</h3><button onClick={()=>setShowCartModal(false)}><X/></button></div>{cart.length===0?<p className="text-center py-8 opacity-50">Empty Cart</p>:<div className="space-y-4 max-h-[50vh] overflow-y-auto">{cart.map(c=><div key={c.id} className="flex justify-between font-medium"><span>{c.name} (x{c.quantity})</span><span>${(getPrice(c.category)*c.quantity).toFixed(2)}</span></div>)}</div>}{cart.length>0&&<button onClick={()=>{setShowCartModal(false);setShowPaymentModal(true)}} className="w-full mt-6 bg-indigo-600 text-white py-3 rounded-xl font-bold">Checkout ${calculateCartTotal()}</button>}</div></div>}
      {showAIModal && <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"><div className={`w-full max-w-md p-8 rounded-3xl text-center ${theme.card}`}><TrendingUp size={40} className="mx-auto text-indigo-500 mb-4"/><h2 className="text-2xl font-bold">Forecast</h2>{loading?<Loader2 className="animate-spin mx-auto mt-6"/>:<><div className="text-5xl font-extrabold my-4 text-indigo-600">{aiResult?.predicted_7_day_demand}</div><p className="text-sm opacity-70 mb-6">Predicted units needed next 7 days</p><div className="p-4 bg-indigo-50 text-indigo-900 rounded-xl text-sm font-medium">{aiResult?.advice}</div></>}<button onClick={()=>setShowAIModal(false)} className="mt-6 w-full py-3 bg-gray-100 rounded-xl font-bold text-gray-600 hover:bg-gray-200">Close</button></div></div>}
      {showEditModal && editingItem && <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"><div className={`w-full max-w-md p-8 rounded-3xl ${theme.card}`}><h3 className="text-xl font-bold mb-4">Edit Item</h3><form onSubmit={handleUpdateItem} className="space-y-4"><input className={`w-full p-3 rounded-xl border ${theme.input}`} value={editFormData.name} onChange={e=>setEditFormData({...editFormData,name:e.target.value})}/><input type="number" className={`w-full p-3 rounded-xl border ${theme.input}`} value={editFormData.current_stock} onChange={e=>setEditFormData({...editFormData,current_stock:e.target.value})}/><button disabled={isUploading} className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold">{isUploading?"Saving...":"Save Changes"}</button><button type="button" onClick={()=>setShowEditModal(false)} className="w-full text-gray-500 py-2">Cancel</button></form></div></div>}
      {showBuyModal && <div className={`rounded-3xl shadow-2xl max-w-sm w-full p-8 relative animate-in zoom-in-95 duration-200 ${theme.card}`}><button onClick={() => setShowBuyModal(false)} className={`absolute top-5 right-5 ${theme.textSub} hover:text-white`}><X size={20}/></button><div className="mb-6"><div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-green-500/10 text-green-600"><ShoppingCart size={28}/></div><h3 className={`text-2xl font-bold ${theme.text}`}>Buy Now</h3><p className={`mt-1 ${theme.textSub}`}>{buyItem?.name}</p></div>{checkoutStep === 1 ? <form onSubmit={handleProceedToPayment}><div className="mb-6"><label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${theme.textSub}`}>Quantity</label><input type="number" min="1" max={buyItem?.current_stock} required className={`w-full p-4 text-3xl font-bold text-center border rounded-2xl outline-none transition-all ${theme.input}`} value={buyAmount} onChange={(e) => setBuyAmount(e.target.value)}/></div><button className="w-full py-4 rounded-2xl font-bold text-white shadow-lg bg-green-600 hover:bg-green-700">Proceed to Payment</button></form> : <form onSubmit={handleFinalPayment} className="space-y-4"><div><label className={`block text-xs font-bold uppercase tracking-wider mb-1 ${theme.textSub}`}>Card Number</label><input type="text" placeholder="0000 0000 0000 0000" className={`w-full p-3.5 border rounded-2xl outline-none ${theme.input}`} required/></div><div className="flex gap-4"><input type="text" placeholder="MM/YY" className={`w-full p-3.5 border rounded-2xl outline-none ${theme.input}`} required/><input type="text" placeholder="CVV" className={`w-24 p-3.5 border rounded-2xl outline-none text-center ${theme.input}`} required/></div><button disabled={isProcessingPayment} className="w-full py-4 mt-2 rounded-2xl font-bold text-white shadow-xl bg-green-600 hover:bg-green-700 disabled:opacity-70 flex items-center justify-center gap-2">{isProcessingPayment ? <><Loader2 className="animate-spin" size={20}/> Processing...</> : `Pay $${(getPrice(buyItem?.category) * parseInt(buyAmount || 0)).toFixed(2)}`}</button><button type="button" onClick={() => setCheckoutStep(1)} className={`w-full text-xs font-bold mt-2 ${theme.textSub} hover:text-white`}>Go Back</button></form>}</div>}
    </div>
  )
}

function ChatWidget({ API_URL, userRole, darkMode }) {
  const [showChat, setShowChat] = useState(false); const [messages, setMessages] = useState([{ sender: 'bot', text: 'Hi! I am TextileAI.' }]); const [input, setInput] = useState(''); const [isTyping, setIsTyping] = useState(false); const chatEndRef = useRef(null);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }) }, [messages]);
  const handleSend = async (e) => { e.preventDefault(); if (!input.trim()) return; const userMsg = input; setMessages(p => [...p, { sender: 'user', text: userMsg }]); setInput(''); setIsTyping(true); try { const res = await fetch(`${API_URL}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: userMsg, role: userRole }) }); const data = await res.json(); setMessages(p => [...p, { sender: 'bot', text: data.answer }]) } catch { setMessages(p => [...p, { sender: 'bot', text: "Offline." }]) } finally { setIsTyping(false) } };
  return <div className="fixed bottom-6 right-6 z-50">{!showChat ? <button onClick={() => setShowChat(true)} className="w-14 h-14 bg-indigo-600 text-white rounded-full shadow-2xl flex items-center justify-center"><MessageSquare/></button> : <div className={`w-80 h-96 rounded-3xl shadow-2xl border flex flex-col overflow-hidden ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'}`}><div className="p-4 bg-indigo-600 text-white flex justify-between"><span className="font-bold flex items-center gap-2"><Bot size={18}/> AI</span><button onClick={() => setShowChat(false)}><X size={18}/></button></div><div className="flex-1 p-4 overflow-y-auto space-y-2">{messages.map((m, i) => <div key={i} className={`p-2 rounded-xl text-sm ${m.sender === 'user' ? 'bg-indigo-600 text-white ml-auto' : 'bg-slate-100 text-black'}`}>{m.text}</div>)}{isTyping&&<p className="text-xs opacity-50">typing...</p>}<div ref={chatEndRef}></div></div><form onSubmit={handleSend} className="p-3 border-t flex gap-2"><input className="flex-1 p-2 rounded-lg bg-transparent border outline-none" value={input} onChange={e=>setInput(e.target.value)}/><button><Send size={18}/></button></form></div>}</div>
}

function PaymentModal({ amount, onSuccess, onClose, darkMode }) {
  const [clientSecret, setClientSecret] = useState('');
  useEffect(() => { fetch("http://127.0.0.1:8000/api/create-payment-intent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount: Math.round(amount * 100) }) }).then(res => res.json()).then(data => setClientSecret(data.clientSecret)) }, [amount]);
  return <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60] animate-in fade-in"><div className={`w-full max-w-md p-6 rounded-3xl ${darkMode ? 'bg-slate-900 text-white' : 'bg-white'}`}><div className="flex justify-between mb-4"><h3 className="text-xl font-bold">Pay ${amount}</h3><button onClick={onClose}><X/></button></div>{clientSecret ? <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: darkMode ? 'night' : 'stripe' } }}><CheckoutForm onSuccess={onSuccess} /></Elements> : <Loader2 className="animate-spin mx-auto"/>}</div></div>
}

function CheckoutForm({ onSuccess }) {
  const stripe = useStripe(); const elements = useElements(); const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => { e.preventDefault(); if (!stripe || !elements) return; setLoading(true); const { error } = await elements.submit(); if (error) { setLoading(false); return; } const { error: payError } = await stripe.confirmPayment({ elements, confirmParams: { return_url: window.location.href }, redirect: "if_required" }); if (!payError) onSuccess(); setLoading(false); };
  return <form onSubmit={handleSubmit} className="space-y-4"><PaymentElement /><button disabled={!stripe || loading} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold">{loading ? "Processing..." : "Pay Now"}</button></form>
}

export default App