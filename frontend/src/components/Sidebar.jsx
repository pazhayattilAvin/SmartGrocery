import React, { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, ShoppingCart, Package, Brain, Trash2,
  Wallet, ClipboardList, ChefHat, User, Zap, X, Menu, Shield
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const NAV = [
  { to: '/',         icon: LayoutDashboard, label: 'Dashboard',       color: '#22c55e' },
  { to: '/shop',     icon: ShoppingCart,    label: 'Grocery Shop',    color: '#3b82f6' },
  { to: '/inventory',icon: Package,         label: 'Inventory',       color: '#f59e0b' },
  { to: '/ai',       icon: Brain,           label: 'AI Suggestions',  color: '#a855f7' },
  { to: '/waste',    icon: Trash2,          label: 'Waste Analytics', color: '#ef4444' },
  { to: '/budget',   icon: Wallet,          label: 'Budget',          color: '#14b8a6' },
  { to: '/orders',   icon: ClipboardList,   label: 'Orders',          color: '#f97316' },
  { to: '/recipes',  icon: ChefHat,         label: 'Smart Recipes',   color: '#ec4899' },
  { to: '/profile',  icon: User,            label: 'Profile',         color: '#94a3b8' },
]

export default function Sidebar() {
  const { user } = useAuth()
  const location = useLocation()

  return (
    <motion.aside
      initial={{ x: -260 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.35, ease: [0.4,0,0.2,1] }}
      style={{
        width: 260, height: '100vh', position: 'sticky', top: 0,
        background: 'linear-gradient(180deg, #0f1729 0%, #0a0e1a 100%)',
        borderRight: '1px solid rgba(255,255,255,0.07)',
        display: 'flex', flexDirection: 'column', overflowY: 'auto', flexShrink: 0,
        zIndex: 100,
      }}
    >
      {/* Logo */}
      <div style={{ padding: '1.5rem 1.25rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: 'linear-gradient(135deg, #22c55e, #14b8a6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.2rem', boxShadow: '0 4px 15px rgba(34,197,94,0.35)'
          }}>🛒</div>
          <div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: '1rem', color: '#f8fafc' }}>SmartGrocery</div>
            <div style={{ fontSize: '0.7rem', color: '#22c55e', fontWeight: 600 }}>AI Powered</div>
          </div>
        </div>
      </div>

      {/* User */}
      <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg, #a855f7, #3b82f6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.85rem', fontWeight: 700, color: '#fff', flexShrink: 0
          }}>
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#f8fafc', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {user?.username || 'User'}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {user?.email}
            </div>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav style={{ padding: '0.75rem 0.75rem', flex: 1 }}>
        <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#64748b', letterSpacing: '0.1em', padding: '0 0.5rem', marginBottom: '0.5rem' }}>NAVIGATION</div>
        {(user?.role === 'admin' || user?.is_admin) && (
          <NavLink to="/admin">
            {({ isActive }) => (
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: '0.65rem 0.85rem', borderRadius: 10, marginBottom: 2,
                  background: isActive ? 'rgba(234,179,8,0.15)' : 'transparent',
                  border: isActive ? '1px solid rgba(255,255,255,0.08)' : '1px solid transparent',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: isActive ? '#eab308' : 'rgba(255,255,255,0.05)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, transition: 'all 0.2s ease',
                }}>
                  <Shield size={15} color={isActive ? '#fff' : '#64748b'} />
                </div>
                <span style={{
                  fontSize: '0.82rem', fontWeight: isActive ? 600 : 500,
                  color: isActive ? '#f8fafc' : '#94a3b8',
                  transition: 'color 0.2s',
                }}>Admin Panel</span>
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: '#eab308' }}
                  />
                )}
              </motion.div>
            )}
          </NavLink>
        )}
        {NAV.map(({ to, icon: Icon, label, color }) => (
          <NavLink key={to} to={to} end={to === '/'}>
            {({ isActive }) => (
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: '0.65rem 0.85rem', borderRadius: 10, marginBottom: 2,
                  background: isActive ? `rgba(${color === '#22c55e' ? '34,197,94' : color === '#3b82f6' ? '59,130,246' : color === '#f59e0b' ? '245,158,11' : color === '#a855f7' ? '168,85,247' : color === '#ef4444' ? '239,68,68' : color === '#14b8a6' ? '20,184,166' : color === '#f97316' ? '249,115,22' : color === '#ec4899' ? '236,72,153' : '148,163,184'},0.15)` : 'transparent',
                  border: isActive ? `1px solid rgba(255,255,255,0.08)` : '1px solid transparent',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: isActive ? color : 'rgba(255,255,255,0.05)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, transition: 'all 0.2s ease',
                }}>
                  <Icon size={15} color={isActive ? '#fff' : '#64748b'} />
                </div>
                <span style={{
                  fontSize: '0.82rem', fontWeight: isActive ? 600 : 500,
                  color: isActive ? '#f8fafc' : '#94a3b8',
                  transition: 'color 0.2s',
                }}>{label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: color }}
                  />
                )}
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{
          padding: '0.85rem', borderRadius: 12,
          background: 'linear-gradient(135deg, rgba(34,197,94,0.1), rgba(20,184,166,0.1))',
          border: '1px solid rgba(34,197,94,0.15)',
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.25rem' }}>
            <Zap size={14} color="#22c55e" />
            <span style={{ fontSize:'0.75rem', fontWeight:700, color:'#22c55e' }}>AI ACTIVE</span>
          </div>
          <div style={{ fontSize:'0.7rem', color:'#64748b' }}>Learning your patterns for smarter suggestions</div>
        </div>
      </div>
    </motion.aside>
  )
}
