import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'
import { ArrowLeft } from 'lucide-react'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      // Calls the forgot password API.
      // Expected backend logic: validates user and prints the reset token in console.
      await authAPI.forgotPassword({ email })
      toast.success('If the email is registered, a reset link has been sent.')
      navigate('/login')
    } catch (err) {
      toast.error('Failed to process request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0a0e1a' }}>
      <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.4 }}
        style={{ width:'100%', maxWidth:400, padding:'2rem', background:'rgba(255,255,255,0.02)', borderRadius:16, border:'1px solid rgba(255,255,255,0.06)' }}>
        
        <Link to="/login" style={{ display:'inline-flex', alignItems:'center', gap:'0.25rem', color:'#94a3b8', textDecoration:'none', fontSize:'0.85rem', marginBottom:'1.5rem', fontWeight:600 }}>
          <ArrowLeft size={14} /> Back to Login
        </Link>

        <h2 style={{ margin:0, fontSize:'1.5rem', fontWeight:800, color:'#f8fafc', marginBottom:'0.5rem' }}>Reset Password</h2>
        <p style={{ margin:0, color:'#94a3b8', fontSize:'0.85rem', marginBottom:'2rem', lineHeight:1.5 }}>
          Enter your email address and we'll simulate sending you a reset link. Check your server console for the link.
        </p>

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input required type="email" className="input" placeholder="your@email.com" 
              value={email} onChange={e => setEmail(e.target.value)} />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ justifyContent:'center', minHeight:44 }}>
            {loading ? <span className="spinner" style={{width:20,height:20}}/> : 'Send Reset Link'}
          </button>
        </form>
      </motion.div>
    </div>
  )
}
