import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { User, Save, Users, Home, LogOut } from 'lucide-react'
import { usersAPI, familyAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [group, setGroup] = useState(null)
  const [inviteCode, setInviteCode] = useState('')
  const [creating, setCreating] = useState(false)
  const [groupName, setGroupName] = useState('')

  useEffect(() => {
    usersAPI.getProfile().then(r => {
      setProfile(r.data)
      setForm(r.data.profile || {})
    }).catch(() => {})
    familyAPI.myGroup().then(r => setGroup(r.data)).catch(() => {})
  }, [])

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      await usersAPI.update(form)
      toast.success('Profile updated!')
    } catch { toast.error('Failed to update') } finally { setSaving(false) }
  }

  const handleJoin = async () => {
    if (!inviteCode) return
    try {
      await familyAPI.join(inviteCode)
      toast.success('Joined group!')
      familyAPI.myGroup().then(r => setGroup(r.data)).catch(() => {})
    } catch (e) { toast.error(e.response?.data?.detail || 'Failed') }
  }

  const handleCreate = async () => {
    if (!groupName) return
    try {
      await familyAPI.create({ name: groupName, shared_budget: 0 })
      toast.success('Family group created!')
      setCreating(false); setGroupName('')
      familyAPI.myGroup().then(r => setGroup(r.data)).catch(() => {})
    } catch (e) { toast.error(e.response?.data?.detail || 'Failed') }
  }

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Profile & Settings 👤</h1>
        <p className="page-subtitle">Manage your account, preferences, and household settings</p>
      </div>

      <div className="grid-2" style={{ alignItems:'start' }}>
        {/* Profile Form */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="card">
          <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1.5rem' }}>
            <div style={{ width:64, height:64, borderRadius:'50%', background:'linear-gradient(135deg,#a855f7,#3b82f6)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.5rem', fontWeight:800, color:'#fff' }}>
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight:700, fontSize:'1rem' }}>{profile?.profile?.full_name || user?.username}</div>
              <div style={{ fontSize:'0.8rem', color:'#94a3b8' }}>{user?.email}</div>
              <span className="badge badge-green" style={{ fontSize:'0.65rem', marginTop:'0.25rem' }}>{user?.role}</span>
            </div>
          </div>

          <form onSubmit={handleSave} style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
            <div className="grid-2">
              <div className="input-group"><label className="input-label">Full Name</label><input className="input" value={form.full_name||''} onChange={set('full_name')} /></div>
              <div className="input-group"><label className="input-label">Phone</label><input className="input" value={form.phone||''} onChange={set('phone')} /></div>
            </div>
            <div className="input-group"><label className="input-label">Address</label><input className="input" value={form.address||''} onChange={set('address')} /></div>
            <div className="grid-2">
              <div className="input-group"><label className="input-label">City</label><input className="input" value={form.city||''} onChange={set('city')} /></div>
              <div className="input-group"><label className="input-label">State</label><input className="input" value={form.state||''} onChange={set('state')} /></div>
            </div>
            <div className="grid-2">
              <div className="input-group"><label className="input-label">Monthly Budget (₹)</label><input className="input" type="number" value={form.monthly_budget||5000} onChange={set('monthly_budget')} /></div>
              <div className="input-group"><label className="input-label">Household Size</label><input className="input" type="number" min="1" max="20" value={form.household_size||1} onChange={set('household_size')} /></div>
            </div>
            <div className="grid-2">
              <div className="input-group"><label className="input-label">Diet Preference</label>
                <select className="input" value={form.dietary_preference||'none'} onChange={set('dietary_preference')}>
                  {['none','vegetarian','vegan','non-vegetarian'].map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="input-group"><label className="input-label">Shopping Frequency</label>
                <select className="input" value={form.shopping_frequency||'weekly'} onChange={set('shopping_frequency')}>
                  {['daily','twice-weekly','weekly','bi-weekly','monthly'].map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">AI Sensitivity: {form.ai_sensitivity || 0.7}</label>
              <input type="range" min="0.1" max="1" step="0.1" value={form.ai_sensitivity||0.7} onChange={set('ai_sensitivity')}
                style={{ width:'100%', accentColor:'#22c55e' }} />
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.65rem', color:'#64748b' }}>
                <span>Less frequent</span><span>More suggestions</span>
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn btn-primary" style={{ justifyContent:'center' }}>
              {saving ? <span className="spinner" style={{width:18,height:18}}/> : <><Save size={15}/> Save Changes</>}
            </button>
          </form>
        </motion.div>

        <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
          {/* Account Info */}
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }} className="card">
            <h3 style={{ fontSize:'1rem', marginBottom:'1rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <User size={17} color="#3b82f6"/> Account Details
            </h3>
            {[['Username', user?.username], ['Email', user?.email], ['Role', user?.role], ['Member since', user?.created_at ? new Date(user.created_at).toLocaleDateString('en-IN') : 'N/A']].map(([k,v]) => (
              <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'0.5rem 0', borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ fontSize:'0.8rem', color:'#64748b' }}>{k}</span>
                <span style={{ fontSize:'0.8rem', fontWeight:500 }}>{v || '—'}</span>
              </div>
            ))}
          </motion.div>

          {/* Family Group */}
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }} className="card">
            <h3 style={{ fontSize:'1rem', marginBottom:'1rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <Home size={17} color="#f59e0b"/> Household Group
            </h3>
            {group?.group ? (
              <div>
                <div style={{ fontWeight:700, marginBottom:'0.5rem' }}>{group.group.name}</div>
                <div style={{ fontSize:'0.8rem', color:'#94a3b8', marginBottom:'0.75rem' }}>
                  Invite Code: <code style={{ background:'rgba(255,255,255,0.05)', padding:'0.1rem 0.4rem', borderRadius:4, color:'#22c55e' }}>{group.group.invite_code}</code>
                </div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem' }}>
                  {group.members?.map(m => (
                    <div key={m.id} style={{ display:'flex', alignItems:'center', gap:'0.4rem', padding:'0.3rem 0.6rem', background:'rgba(255,255,255,0.04)', borderRadius:8 }}>
                      <div style={{ width:20, height:20, borderRadius:'50%', background:'linear-gradient(135deg,#a855f7,#3b82f6)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.6rem', fontWeight:700 }}>
                        {m.username?.[0]?.toUpperCase()}
                      </div>
                      <span style={{ fontSize:'0.72rem' }}>{m.username}</span>
                      {m.role === 'owner' && <span className="badge badge-purple" style={{ fontSize:'0.55rem', padding:'0.05rem 0.3rem' }}>owner</span>}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                <div style={{ display:'flex', gap:'0.5rem' }}>
                  <input className="input" placeholder="Enter invite code" value={inviteCode} onChange={e => setInviteCode(e.target.value)} style={{ flex:1 }} />
                  <button onClick={handleJoin} className="btn btn-secondary btn-sm">Join</button>
                </div>
                {!creating ? (
                  <button onClick={() => setCreating(true)} className="btn btn-primary btn-sm"><Users size={14}/> Create Family Group</button>
                ) : (
                  <div style={{ display:'flex', gap:'0.5rem' }}>
                    <input className="input" placeholder="Group name e.g. Smith Family" value={groupName} onChange={e => setGroupName(e.target.value)} style={{ flex:1 }} />
                    <button onClick={handleCreate} className="btn btn-primary btn-sm">Create</button>
                    <button onClick={() => setCreating(false)} className="btn btn-secondary btn-sm">Cancel</button>
                  </div>
                )}
              </div>
            )}
          </motion.div>

          {/* Logout */}
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}>
            <button onClick={() => { logout(); navigate('/login') }} className="btn btn-danger btn-lg" style={{ width:'100%', justifyContent:'center' }}>
              <LogOut size={17}/> Sign Out
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
