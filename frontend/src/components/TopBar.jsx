import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart, Bell, Search, LogOut, X, Check } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { notifAPI } from '../services/api'

export default function TopBar() {
  const { user, logout } = useAuth()
  const { count, setIsOpen: setCartOpen } = useCart()
  const navigate = useNavigate()
  const [notifs, setNotifs] = useState([])
  const [unread, setUnread] = useState(0)
  const [showNotifs, setShowNotifs] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    notifAPI.unreadCount().then(r => setUnread(r.data.count)).catch(() => {})
    notifAPI.getAll().then(r => setNotifs(r.data.slice(0, 8))).catch(() => {})
  }, [])

  const handleMarkAll = async () => {
    await notifAPI.markAllRead()
    setUnread(0)
    setNotifs(prev => prev.map(n => ({ ...n, is_read: true })))
  }

  const handleLogout = () => { logout(); navigate('/login') }

  const priorityColor = { critical: '#ef4444', high: '#f97316', normal: '#3b82f6', low: '#94a3b8' }

  return (
    <header style={{
      height: 64, padding: '0 1.5rem', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', gap: '1rem',
      background: 'rgba(10,14,26,0.95)', backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.07)',
      position: 'sticky', top: 0, zIndex: 50,
    }}>
      {/* Search */}
      <div style={{ flex: 1, maxWidth: 420, position: 'relative' }}>
        <Search size={16} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#64748b' }} />
        <input
          className="input"
          placeholder="Search groceries, recipes, items..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => { if(e.key === 'Enter' && search) navigate(`/shop?q=${search}`) }}
          style={{ paddingLeft: '2.5rem', height: 40, fontSize: '0.82rem', borderRadius: 10 }}
        />
      </div>

      {/* Actions */}
      <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
        {/* Cart */}
        <motion.button whileTap={{ scale:0.9 }} className="btn btn-secondary btn-icon" style={{ position:'relative' }}
          onClick={() => setCartOpen(true)}>
          <ShoppingCart size={18} />
          {count > 0 && (
            <motion.span initial={{ scale:0 }} animate={{ scale:1 }}
              style={{
                position:'absolute', top:-6, right:-6,
                background:'#22c55e', color:'#fff', borderRadius:'50%',
                width:18, height:18, display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:'0.65rem', fontWeight:700,
              }}>{count}</motion.span>
          )}
        </motion.button>

        {/* Notifications */}
        <div style={{ position:'relative' }}>
          <motion.button whileTap={{ scale:0.9 }} className="btn btn-secondary btn-icon" style={{ position:'relative' }}
            onClick={() => setShowNotifs(v => !v)}>
            <Bell size={18} />
            {unread > 0 && <span className="notif-dot" />}
          </motion.button>

          <AnimatePresence>
            {showNotifs && (
              <motion.div
                initial={{ opacity:0, y:10, scale:0.95 }}
                animate={{ opacity:1, y:0, scale:1 }}
                exit={{ opacity:0, y:10, scale:0.95 }}
                transition={{ duration:0.2 }}
                style={{
                  position:'absolute', right:0, top:'calc(100% + 10px)',
                  width:340, background:'#111827',
                  border:'1px solid rgba(255,255,255,0.1)',
                  borderRadius:16, overflow:'hidden',
                  boxShadow:'0 20px 60px rgba(0,0,0,0.6)', zIndex:999,
                }}>
                <div style={{ padding:'1rem 1.25rem', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span style={{ fontWeight:700, fontSize:'0.9rem' }}>Notifications</span>
                  <div style={{ display:'flex', gap:'0.5rem' }}>
                    {unread > 0 && <button onClick={handleMarkAll} className="btn btn-ghost btn-sm" style={{ fontSize:'0.7rem' }}><Check size={12}/> All read</button>}
                    <button onClick={() => setShowNotifs(false)} className="btn btn-ghost btn-icon" style={{ padding:'0.25rem' }}><X size={14}/></button>
                  </div>
                </div>
                <div style={{ maxHeight:360, overflowY:'auto' }}>
                  {notifs.length === 0 && <div className="empty-state" style={{ padding:'2rem' }}><div className="empty-icon">🔔</div><p>No notifications</p></div>}
                  {notifs.map(n => (
                    <div key={n.id} style={{
                      padding:'0.85rem 1.25rem',
                      background: n.is_read ? 'transparent' : 'rgba(255,255,255,0.02)',
                      borderBottom:'1px solid rgba(255,255,255,0.04)',
                      borderLeft: `3px solid ${priorityColor[n.priority] || '#3b82f6'}`,
                      transition:'background 0.2s',
                    }}>
                      <div style={{ fontWeight:600, fontSize:'0.82rem', color:'#f8fafc', marginBottom:'0.2rem' }}>{n.title}</div>
                      <div style={{ fontSize:'0.74rem', color:'#94a3b8', lineHeight:1.4 }}>{n.message}</div>
                      <div style={{ fontSize:'0.68rem', color:'#64748b', marginTop:'0.35rem' }}>
                        {new Date(n.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User */}
        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
          <div style={{
            width:32, height:32, borderRadius:'50%',
            background:'linear-gradient(135deg,#a855f7,#3b82f6)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontWeight:700, fontSize:'0.8rem',
          }}>{user?.username?.[0]?.toUpperCase()}</div>
          <span style={{ fontSize:'0.82rem', fontWeight:600, color:'#f8fafc' }}>{user?.username}</span>
        </div>

        {/* Logout */}
        <motion.button whileTap={{ scale:0.9 }} onClick={handleLogout}
          className="btn btn-ghost btn-icon" title="Logout">
          <LogOut size={17} color="#94a3b8" />
        </motion.button>
      </div>
    </header>
  )
}
