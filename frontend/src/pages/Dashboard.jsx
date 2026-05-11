import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { aiAPI, inventoryAPI, wasteAPI } from '../services/api'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Brain, Package, Trash2, Wallet, ShoppingCart, TrendingUp, AlertTriangle, Zap, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const CARD_DELAY = [0, 0.08, 0.16, 0.24, 0.32, 0.4]

function AnimatedNumber({ value, prefix = '', suffix = '' }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    const end = parseFloat(value) || 0
    let start = 0; const dur = 800; const step = 16
    const inc = end / (dur / step)
    const timer = setInterval(() => {
      start += inc
      if (start >= end) { setDisplay(end); clearInterval(timer) }
      else setDisplay(start)
    }, step)
    return () => clearInterval(timer)
  }, [value])
  return <span>{prefix}{typeof display === 'number' ? display.toFixed(value % 1 !== 0 ? 0 : 0) : 0}{suffix}</span>
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [summary, setSummary] = useState(null)
  const [invSummary, setInvSummary] = useState(null)
  const [wasteAnalytics, setWasteAnalytics] = useState(null)
  const [recs, setRecs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      aiAPI.dashboardSummary(),
      inventoryAPI.summary(),
      wasteAPI.analytics(),
      aiAPI.recommendations(),
    ]).then(([s, inv, w, r]) => {
      setSummary(s.data)
      setInvSummary(inv.data)
      setWasteAnalytics(w.data)
      setRecs(r.data.slice(0, 4))
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const budgetPct = summary ? Math.min(100, (summary.budget_spent / Math.max(summary.budget_total, 1)) * 100) : 0

  const METRICS = [
    { label:'Inventory Items',   value: summary?.inventory_total ?? 0,        icon:'📦', color:'#3b82f6', bg:'rgba(59,130,246,0.1)',   to:'/inventory', change:'+2 today' },
    { label:'Expiring Soon',     value: summary?.expiring_soon ?? 0,           icon:'⚠️', color:'#f59e0b', bg:'rgba(245,158,11,0.1)',   to:'/inventory', change:'Check now' },
    { label:'Total Orders',      value: summary?.total_orders ?? 0,            icon:'🛒', color:'#6366f1', bg:'rgba(99,102,241,0.1)',   to:'/orders',    change:`${summary?.delivered_orders ?? 0} delivered` },
    { label:'In Progress',       value: summary?.in_progress_orders ?? 0,      icon:'🚚', color:'#f59e0b', bg:'rgba(245,158,11,0.1)',   to:'/orders',    change:'Being prepared' },
    { label:'Budget Used',       value: `${budgetPct.toFixed(0)}%`,            icon:'💰', color:'#14b8a6', bg:'rgba(20,184,166,0.1)',   to:'/budget',    change:`₹${summary?.budget_remaining ?? 0} left` },
    { label:'AI Suggestions',    value: summary?.ai_recommendations_pending ?? 0, icon:'🧠', color:'#a855f7', bg:'rgba(168,85,247,0.1)', to:'/ai',      change:'Review now' },
  ]

  const wasteChartData = wasteAnalytics?.monthly_trend || []

  if (loading) return (
    <div style={{ padding:'2rem' }}>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1.25rem', marginBottom:'1.5rem' }}>
        {[...Array(6)].map((_,i) => <div key={i} className="skeleton" style={{ height:130, borderRadius:16 }} />)}
      </div>
    </div>
  )

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div>
            <h1 className="page-title">Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.username?.split('_')[0]} 👋</h1>
            <p className="page-subtitle">Here's your smart grocery intelligence overview for today</p>
          </div>
          <div style={{ display:'flex', gap:'0.75rem' }}>
            <button onClick={() => navigate('/shop')} className="btn btn-primary">
              <ShoppingCart size={16}/> Shop Now
            </button>
            <button onClick={() => navigate('/ai')} className="btn btn-secondary">
              <Brain size={16}/> AI Panel
            </button>
          </div>
        </div>
      </div>

      {/* Anomaly Alert */}
      {summary?.anomaly_detected && (
        <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }}
          style={{ padding:'0.85rem 1.25rem', borderRadius:12, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1.5rem' }}>
          <AlertTriangle size={18} color="#ef4444" />
          <div>
            <span style={{ fontWeight:700, color:'#f87171', fontSize:'0.85rem' }}>Spending Anomaly Detected! </span>
            <span style={{ fontSize:'0.82rem', color:'#94a3b8' }}>Your spending is higher than expected for this point in the month.</span>
          </div>
          <button onClick={() => navigate('/budget')} className="btn btn-danger btn-sm" style={{ marginLeft:'auto' }}>View Budget</button>
        </motion.div>
      )}

      {/* Metric Cards */}
      <div className="grid-3 stagger" style={{ marginBottom:'2rem' }}>
        {METRICS.map((m, i) => (
          <motion.div key={m.label}
            initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay: CARD_DELAY[i] }}
            onClick={() => navigate(m.to)} className="metric-card" style={{ cursor:'pointer' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <div className="metric-icon" style={{ background: m.bg }}>{m.icon}</div>
              <ArrowRight size={14} color="#64748b" />
            </div>
            <div className="metric-value" style={{ color: m.color }}>
              {m.prefix || ''}<AnimatedNumber value={parseFloat(String(m.value).replace('%',''))} />{String(m.value).includes('%') ? '%' : ''}
            </div>
            <div className="metric-label">{m.label}</div>
            <div style={{ fontSize:'0.72rem', color:'#64748b' }}>{m.change}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom:'2rem' }}>
        {/* Budget Progress */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.35 }} className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
            <div>
              <h3 style={{ fontSize:'1rem', marginBottom:'0.25rem' }}>Monthly Budget</h3>
              <p style={{ fontSize:'0.78rem' }}>₹{summary?.budget_spent?.toFixed(0) ?? 0} of ₹{summary?.budget_total?.toFixed(0) ?? 5000}</p>
            </div>
            <span className={`badge ${budgetPct > 90 ? 'badge-red' : budgetPct > 70 ? 'badge-yellow' : 'badge-green'}`}>
              {budgetPct.toFixed(0)}% used
            </span>
          </div>
          <div className="progress-bar" style={{ marginBottom:'1rem' }}>
            <motion.div className="progress-fill"
              initial={{ width:0 }} animate={{ width:`${budgetPct}%` }} transition={{ duration:1, delay:0.5 }}
              style={{ background: budgetPct > 90 ? 'linear-gradient(90deg,#ef4444,#dc2626)' : budgetPct > 70 ? 'linear-gradient(90deg,#f59e0b,#d97706)' : 'linear-gradient(90deg,#22c55e,#14b8a6)' }}
            />
          </div>
          <div style={{ display:'flex', gap:'1rem' }}>
            {[['Spent','budget_spent','#ef4444'],['Remaining','budget_remaining','#22c55e']].map(([lbl,key,col]) => (
              <div key={lbl} style={{ flex:1, padding:'0.75rem', background:'rgba(255,255,255,0.03)', borderRadius:8 }}>
                <div style={{ fontSize:'0.68rem', color:'#64748b', marginBottom:'0.25rem' }}>{lbl}</div>
                <div style={{ fontWeight:700, color:col, fontSize:'1rem' }}>₹{summary?.[key]?.toFixed(0) ?? 0}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Waste Trend */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }} className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
            <div>
              <h3 style={{ fontSize:'1rem', marginBottom:'0.25rem' }}>Waste Trend</h3>
              <p style={{ fontSize:'0.78rem' }}>Monthly food waste value</p>
            </div>
            <span className="badge badge-red">₹{wasteAnalytics?.total_waste_value?.toFixed(0) ?? 0} total</span>
          </div>
          {wasteChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={100}>
              <AreaChart data={wasteChartData} margin={{ top:5, right:5, bottom:0, left:-20 }}>
                <defs>
                  <linearGradient id="wasteGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill:'#64748b', fontSize:10 }} />
                <YAxis tick={{ fill:'#64748b', fontSize:10 }} />
                <Tooltip contentStyle={{ background:'#1a2235', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'#f8fafc', fontSize:12 }} />
                <Area type="monotone" dataKey="value" stroke="#ef4444" strokeWidth={2} fill="url(#wasteGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="empty-state" style={{ padding:'1.5rem' }}><div>No waste data yet</div></div>}
        </motion.div>
      </div>

      {/* AI Recommendations Preview */}
      <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.5 }} className="card">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
            <div style={{ width:36, height:36, borderRadius:10, background:'rgba(168,85,247,0.15)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Brain size={18} color="#a855f7" />
            </div>
            <div>
              <h3 style={{ fontSize:'1rem', margin:0 }}>AI Recommendations</h3>
              <p style={{ fontSize:'0.75rem' }}>Based on your purchase patterns</p>
            </div>
          </div>
          <button onClick={() => navigate('/ai')} className="btn btn-secondary btn-sm">View All <ArrowRight size={13}/></button>
        </div>
        {recs.length === 0 ? (
          <div className="empty-state" style={{ padding:'1.5rem' }}><div className="empty-icon">🧠</div><p>Shop more to unlock AI suggestions</p></div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'0.75rem' }}>
            {recs.map((rec, i) => (
              <motion.div key={i} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay: 0.5 + i*0.07 }}
                style={{ padding:'0.85rem', borderRadius:10, background:'rgba(168,85,247,0.05)', border:'1px solid rgba(168,85,247,0.15)', display:'flex', gap:'0.75rem', alignItems:'flex-start' }}>
                <div style={{ fontSize:'1.2rem', flexShrink:0 }}>
                  {rec.reason_code === 'frequency' ? '🔄' : rec.reason_code === 'expiry_soon' ? '⚡' : '💡'}
                </div>
                <div style={{ minWidth:0 }}>
                  <div style={{ fontWeight:600, fontSize:'0.8rem', color:'#f8fafc', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{rec.item_name}</div>
                  <div style={{ fontSize:'0.7rem', color:'#94a3b8', marginTop:'0.2rem', lineHeight:1.4 }}>{rec.reason}</div>
                  <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.4rem' }}>
                    <span className="badge badge-purple" style={{ fontSize:'0.62rem' }}>{(rec.confidence_score*100).toFixed(0)}% confident</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
