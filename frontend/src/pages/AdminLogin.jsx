import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function AdminLogin() {
  const { adminLogin } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ email:'', password:'' })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await adminLogin(form.email, form.password)
      toast.success('Admin access granted! 🛡️')
      navigate('/admin')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Unauthorized Access')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0f1729' }}>
      <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.4 }}
        style={{ width:'100%', maxWidth:420, padding:'2.5rem', background:'rgba(255,255,255,0.02)', borderRadius:16, border:'1px solid rgba(234,179,8,0.2)', boxShadow:'0 10px 40px rgba(234,179,8,0.1)' }}>
        
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', marginBottom:'2rem' }}>
          <div style={{ width:56, height:56, borderRadius:16, background:'linear-gradient(135deg,#eab308,#ca8a04)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'1rem' }}>
            <Shield size={28} color="#fff" />
          </div>
          <h2 style={{ margin:0, fontSize:'1.6rem', fontWeight:800, color:'#f8fafc' }}>Admin Portal</h2>
          <p style={{ margin:0, color:'#94a3b8', fontSize:'0.85rem', marginTop:'0.25rem' }}>Restricted access. Authorized personnel only.</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
          <div className="input-group">
            <label className="input-label" style={{ color:'#e2e8f0' }}>Admin Email</label>
            <input className="input" type="email" placeholder="admin@smartgrocery.com" value={form.email} onChange={set('email')} required style={{ background:'rgba(0,0,0,0.2)', borderColor:'rgba(255,255,255,0.1)' }} />
          </div>
          <div className="input-group">
            <label className="input-label" style={{ color:'#e2e8f0' }}>Password</label>
            <div style={{ position:'relative' }}>
              <input className="input" type={showPass?'text':'password'} placeholder="••••••••" value={form.password} onChange={set('password')} required style={{ paddingRight:'2.5rem', background:'rgba(0,0,0,0.2)', borderColor:'rgba(255,255,255,0.1)' }} />
              <button type="button" onClick={() => setShowPass(v => !v)}
                style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#94a3b8', padding:0 }}>
                {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ justifyContent:'center', minHeight:44, background:'linear-gradient(135deg,#eab308,#ca8a04)', border:'none', color:'#fff', marginTop:'0.5rem', fontWeight:700 }}>
            {loading ? <span className="spinner" style={{width:20,height:20}}/> : 'Secure Login'}
          </button>
          
          <div style={{ textAlign:'center', marginTop:'1rem' }}>
             <Link to="/login" style={{ color:'#94a3b8', fontSize:'0.8rem', textDecoration:'none', fontWeight:500 }}>Return to User Login</Link>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
