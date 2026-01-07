import { LayoutDashboard, Package, TrendingUp, ShoppingBag, Settings, Sun, Moon, ChevronRight, ShoppingCart } from 'lucide-react'

export default function Sidebar({ activeTab, setActiveTab, mobileMenuOpen, setMobileMenuOpen, darkMode, toggleTheme, userRole }) {
  const theme = {
    sidebar: darkMode ? 'bg-slate-900/80 border-slate-800 backdrop-blur-xl' : 'bg-white border-slate-100',
    textSub: darkMode ? 'text-slate-400' : 'text-slate-500',
  }

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'inventory', icon: userRole === 'customer' ? ShoppingCart : Package, label: userRole === 'customer' ? 'Product Catalog' : 'Inventory' },
    ...(userRole === 'manager' ? [{ id: 'analytics', icon: TrendingUp, label: 'Analytics' }] : []),
    ...(userRole === 'customer' ? [{ id: 'orders', icon: ShoppingBag, label: 'My Orders' }] : [])
  ]

  return (
    <>
      {mobileMenuOpen && <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden" onClick={() => setMobileMenuOpen(false)}></div>}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col border-r ${theme.sidebar}`}>
        <div className="p-6 flex items-center gap-3"><div className="w-8 h-8 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center text-white"><Package size={20}/></div><span className="text-xl font-bold tracking-tight text-indigo-500">Textile360</span></div>
        <nav className="flex-1 px-4 space-y-1">
          {menuItems.map((item) => (
            <button key={item.id} onClick={() => {setActiveTab(item.id); setMobileMenuOpen(false)}} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-lg' : `${theme.textSub} hover:bg-slate-800/5 hover:text-indigo-500`}`}>
              <item.icon size={20} className={activeTab === item.id ? 'text-white' : 'opacity-70 group-hover:opacity-100'}/> <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-200/10 mt-auto space-y-2">
           <button onClick={toggleTheme} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${theme.textSub} hover:bg-slate-800/5 hover:text-indigo-500`}>{darkMode ? <Sun size={20} className="text-amber-400"/> : <Moon size={20}/>} <span className="font-medium">{darkMode ? "Light Mode" : "Dark Mode"}</span></button>
           <button onClick={() => {setActiveTab('settings'); setMobileMenuOpen(false)}} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-slate-200/50 text-indigo-600 font-semibold' : `${theme.textSub} hover:bg-slate-800/5 hover:text-indigo-500`}`}><Settings size={20}/> <span className="font-medium">Settings</span></button>
        </div>
      </aside>
    </>
  )
}