import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff, ShoppingBag, Zap, Brain, TrendingUp } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const FEATURES = [
  { icon: '🧠', title: 'AI Predictions', desc: 'Knows when you\'ll run out before you do' },
  { icon: '📊', title: 'Waste Analytics', desc: 'Track and reduce household food waste' },
  { icon: '💰', title: 'Budget Intelligence', desc: 'Smart spending insights and anomaly detection' },
  { icon: '🍽️', title: 'Recipe Generator', desc: 'Cook from what you already have at home' },
]

export default function Login() {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ email:'', password:'', username:'', full_name:'' })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
        toast.success('Welcome back! 👋')
      } else {
        await register(form)
        toast.success('Account created! Welcome to SmartGrocery!')
      }
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Something went wrong')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', background:'#0a0e1a', overflowX:'hidden' }}>
      {/* Left Panel */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'center', padding:'3rem', position:'relative', overflow:'hidden' }}>
        {/* Animated background orbs */}
        <div style={{ position:'absolute', inset:0, overflow:'hidden', pointerEvents:'none' }}>
          <motion.div animate={{ scale:[1,1.2,1], opacity:[0.3,0.5,0.3] }} transition={{ duration:6, repeat:Infinity }}
            style={{ position:'absolute', top:'-20%', left:'-20%', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle, rgba(34,197,94,0.15) 0%, transparent 70%)' }} />
          <motion.div animate={{ scale:[1,1.15,1], opacity:[0.2,0.4,0.2] }} transition={{ duration:8, repeat:Infinity, delay:2 }}
            style={{ position:'absolute', bottom:'-10%', right:'-10%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)' }} />
        </div>

        <motion.div initial={{ opacity:0, x:-30 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.6 }}>
          {/* Logo */}
          <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginBottom:'3rem' }}>
            <div style={{ width:52, height:52, borderRadius:16, background:'linear-gradient(135deg,#22c55e,#14b8a6)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.5rem', boxShadow:'0 8px 30px rgba(34,197,94,0.4)' }}>🛒</div>
            <div>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.5rem', fontWeight:800, color:'#f8fafc' }}>SmartGrocery AI</div>
              <div style={{ fontSize:'0.75rem', color:'#22c55e', fontWeight:600 }}>Intelligent Grocery Management</div>
            </div>
          </div>

          <h1 style={{ fontSize:'clamp(1.8rem,4vw,2.8rem)', fontWeight:900, lineHeight:1.2, marginBottom:'1rem' }}>
            Grocery Shopping,<br/><span className="gradient-text">Reimagined with AI</span>
          </h1>
          <p style={{ color:'#94a3b8', marginBottom:'2.5rem', fontSize:'1rem', lineHeight:1.7, maxWidth:440 }}>
            Track inventory, predict needs, reduce waste, and save money — all powered by adaptive machine intelligence that learns your household patterns.
          </p>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.85rem' }}>
            {FEATURES.map((f, i) => (
              <motion.div key={f.title}
                initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay: 0.2 + i*0.1 }}
                style={{ padding:'1rem', borderRadius:12, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)' }}>
                <div style={{ fontSize:'1.3rem', marginBottom:'0.4rem' }}>{f.icon}</div>
                <div style={{ fontSize:'0.8rem', fontWeight:700, color:'#f8fafc', marginBottom:'0.2rem' }}>{f.title}</div>
                <div style={{ fontSize:'0.72rem', color:'#64748b', lineHeight:1.4 }}>{f.desc}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right Panel — Auth Form */}
      <div style={{ width:460, display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem', background:'rgba(255,255,255,0.02)', borderLeft:'1px solid rgba(255,255,255,0.06)' }}>
        <motion.div initial={{ opacity:0, x:30 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.6, delay:0.1 }}
          style={{ width:'100%', maxWidth:380 }}>

          {/* Tabs */}
          <div style={{ display:'flex', background:'rgba(255,255,255,0.04)', borderRadius:12, padding:4, marginBottom:'2rem', border:'1px solid rgba(255,255,255,0.07)' }}>
            {['login','register'].map(m => (
              <button key={m} onClick={() => setMode(m)}
                style={{ flex:1, padding:'0.65rem', borderRadius:10, border:'none', cursor:'pointer', fontWeight:600, fontSize:'0.85rem', fontFamily:"'Inter',sans-serif",
                  background: mode===m ? 'linear-gradient(135deg,#22c55e,#16a34a)' : 'transparent',
                  color: mode===m ? '#fff' : '#94a3b8', transition:'all 0.25s', boxShadow: mode===m ? '0 4px 15px rgba(34,197,94,0.3)' : 'none' }}>
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            {mode === 'register' && (
              <>
                <div className="input-group">
                  <label className="input-label">Full Name</label>
                  <input className="input" placeholder="Your full name" value={form.full_name} onChange={set('full_name')} />
                </div>
                <div className="input-group">
                  <label className="input-label">Username</label>
                  <input className="input" placeholder="Choose a username" value={form.username} onChange={set('username')} required />
                </div>
              </>
            )}
            <div className="input-group">
              <label className="input-label">Email Address</label>
              <input className="input" type="email" placeholder="your@email.com" value={form.email} onChange={set('email')} required />
            </div>
            <div className="input-group">
              <label className="input-label" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                Password
                {mode === 'login' && <Link to="/forgot-password" style={{ color:'#3b82f6', textDecoration:'none', fontSize:'0.75rem', fontWeight:600 }}>Forgot Password?</Link>}
              </label>
              <div style={{ position:'relative' }}>
                <input className="input" type={showPass?'text':'password'} placeholder="••••••••" value={form.password} onChange={set('password')} required style={{ paddingRight:'2.5rem' }} />
                <button type="button" onClick={() => setShowPass(v => !v)}
                  style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#94a3b8', padding:0 }}>
                  {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
            </div>

            <motion.button type="submit" disabled={loading} whileTap={{ scale:0.97 }}
              className="btn btn-primary btn-lg" style={{ justifyContent:'center', marginTop:'0.5rem' }}>
              {loading ? <span className="spinner" style={{width:20,height:20}} /> : mode === 'login' ? '🚀 Sign In' : '✨ Create Account'}
            </motion.button>
          </form>

          {/* Demo hint */}
          <div style={{ marginTop:'1.5rem', padding:'0.85rem 1rem', borderRadius:10, background:'rgba(34,197,94,0.08)', border:'1px solid rgba(34,197,94,0.2)' }}>
            <div style={{ fontSize:'0.75rem', color:'#22c55e', fontWeight:600, marginBottom:'0.25rem' }}>🎯 Demo Account</div>
            <div style={{ fontSize:'0.72rem', color:'#94a3b8' }}>
              Email: <code style={{color:'#f8fafc'}}>demo@smartgrocery.com</code><br/>
              Password: <code style={{color:'#f8fafc'}}>password123</code>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
