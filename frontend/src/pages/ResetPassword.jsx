import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [newPassword, setNewPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  if (!token) {
    return (
      <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0a0e1a' }}>
        <div style={{ color: '#ef4444', textAlign: 'center', padding: '2rem' }}>
          <h2>Invalid Reset Link</h2>
          <p>The reset token is missing. Please request a new link.</p>
          <Link to="/forgot-password" style={{ color: '#3b82f6' }}>Back to Forgot Password</Link>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authAPI.resetPassword({ token, new_password: newPassword })
      toast.success('Password reset successfully! Please log in.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to update password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0a0e1a' }}>
      <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.4 }}
        style={{ width:'100%', maxWidth:400, padding:'2rem', background:'rgba(255,255,255,0.02)', borderRadius:16, border:'1px solid rgba(255,255,255,0.06)' }}>
        
        <h2 style={{ margin:0, fontSize:'1.5rem', fontWeight:800, color:'#f8fafc', marginBottom:'0.5rem' }}>Create New Password</h2>
        <p style={{ margin:0, color:'#94a3b8', fontSize:'0.85rem', marginBottom:'2rem', lineHeight:1.5 }}>
          Please enter your new password below.
        </p>

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
          <div className="input-group">
            <label className="input-label">New Password</label>
            <div style={{ position:'relative' }}>
              <input required type={showPass?'text':'password'} className="input" placeholder="••••••••" 
                value={newPassword} onChange={e => setNewPassword(e.target.value)} style={{ paddingRight:'2.5rem' }} />
              <button type="button" onClick={() => setShowPass(v => !v)}
                  style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#94a3b8', padding:0 }}>
                  {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading || !newPassword} className="btn btn-primary" style={{ justifyContent:'center', minHeight:44 }}>
            {loading ? <span className="spinner" style={{width:20,height:20}}/> : 'Update Password'}
          </button>
        </form>
      </motion.div>
    </div>
  )
}
