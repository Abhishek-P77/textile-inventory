import { useState, useRef, useEffect } from 'react'
import { MessageSquare, Send, Sparkles, Bot, X } from 'lucide-react'

export default function ChatWidget({ API_URL, userRole, darkMode }) {
  const [showChat, setShowChat] = useState(false)
  const [messages, setMessages] = useState([{ sender: 'bot', text: 'Hi! I am TextileAI. Ask me about stock!' }])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }) }, [messages])

  const handleSend = async (e) => {
    e.preventDefault(); if (!input.trim()) return;
    const userMsg = input; setMessages(prev => [...prev, { sender: 'user', text: userMsg }]); setInput(''); setIsTyping(true)
    try {
      const res = await fetch(`${API_URL}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: userMsg, role: userRole }) })
      const data = await res.json()
      setMessages(prev => [...prev, { sender: 'bot', text: data.answer }])
    } catch (err) { setMessages(prev => [...prev, { sender: 'bot', text: "Service offline." }]) } finally { setIsTyping(false) }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!showChat ? (
        <button onClick={() => setShowChat(true)} className="w-14 h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-110"><MessageSquare size={24}/></button>
      ) : (
        <div className={`w-96 h-[500px] rounded-3xl shadow-2xl border flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'}`}>
          <div className="p-4 bg-indigo-600 text-white flex justify-between items-center"><span className="font-bold flex items-center gap-2"><Sparkles size={16}/> TextileAI</span><button onClick={() => setShowChat(false)}><X size={18}/></button></div>
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${m.sender === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : (darkMode ? 'bg-slate-800 text-slate-200' : 'bg-slate-100') + ' rounded-bl-none'}`}>{m.text}</div>
              </div>
            ))}
            {isTyping && <div className="text-xs text-slate-400 ml-2">AI typing...</div>}
            <div ref={chatEndRef}></div>
          </div>
          <form onSubmit={handleSend} className={`p-3 border-t flex gap-2 ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
            <input className={`flex-1 p-2 rounded-lg text-sm outline-none ${darkMode ? 'bg-slate-800 text-white' : 'bg-slate-50'}`} placeholder="Ask..." value={input} onChange={(e) => setInput(e.target.value)}/><button className="p-2 bg-indigo-600 text-white rounded-lg"><Send size={16}/></button>
          </form>
        </div>
      )}
    </div>
  )
}