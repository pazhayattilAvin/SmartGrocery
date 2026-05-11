import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Wallet, Plus, TrendingUp, AlertTriangle, RefreshCw } from 'lucide-react'
import { budgetAPI } from '../services/api'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import toast from 'react-hot-toast'

const MONTH_NAMES = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function BudgetDashboard() {
  const [current, setCurrent] = useState(null)
  const [analytics, setAnalytics] = useState([])
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ month: new Date().getMonth()+1, year: new Date().getFullYear(), total_budget: 5000 })

  const load = async () => {
    setLoading(true)
    try {
      const [c, a, e] = await Promise.all([budgetAPI.current(), budgetAPI.analytics(), budgetAPI.expenses()])
      setCurrent(c.data); setAnalytics(a.data); setExpenses(e.data)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await budgetAPI.create({ ...form, month: parseInt(form.month), year: parseInt(form.year), total_budget: parseFloat(form.total_budget) })
      toast.success('Budget created!'); setShowCreate(false); load()
    } catch (err) { toast.error(err.response?.data?.detail || 'Failed') }
  }

  const handleDetect = async () => {
    const res = await budgetAPI.detectAnomaly()
    if (res.data.anomaly) toast.error(`⚠️ Anomaly: ${res.data.percent_used}% used vs ${res.data.expected_percent}% expected`)
    else toast.success('✅ Spending looks healthy!')
    load()
  }

  const b = current?.budget
  const pct = b ? Math.min(100, (b.spent_amount / Math.max(b.total_budget,1)) * 100) : 0

  // Spend by category
  const catData = b?.category_spent ? Object.entries(b.category_spent).map(([k,v]) => ({ name:k, value:Math.round(v) })) : []
  const PIE_COLORS = ['#22c55e','#3b82f6','#f59e0b','#a855f7','#ef4444','#14b8a6']

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div>
            <h1 className="page-title">Budget Intelligence 💰</h1>
            <p className="page-subtitle">AI-powered spending analysis, anomaly detection, and savings insights</p>
          </div>
          <div style={{ display:'flex', gap:'0.75rem' }}>
            <button onClick={handleDetect} className="btn btn-secondary"><AlertTriangle size={15}/> Detect Anomaly</button>
            <button onClick={() => setShowCreate(true)} className="btn btn-primary"><Plus size={15}/> Set Budget</button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid-3">{[...Array(3)].map((_,i) => <div key={i} className="skeleton" style={{ height:150, borderRadius:16 }} />)}</div>
      ) : !b ? (
        <div className="empty-state">
          <div className="empty-icon">💳</div>
          <h3>No budget set for this month</h3>
          <p>Set a monthly budget to track your grocery spending</p>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>Set Budget</button>
        </div>
      ) : (
        <>
          {/* Anomaly Banner */}
          {b.is_anomaly_detected && (
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}
              style={{ padding:'0.85rem 1.25rem', borderRadius:12, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', display:'flex', gap:'0.75rem', alignItems:'center', marginBottom:'1.5rem' }}>
              <AlertTriangle size={18} color="#ef4444" />
              <div>
                <div style={{ fontWeight:700, color:'#f87171', fontSize:'0.85rem' }}>Spending Anomaly!</div>
                <div style={{ fontSize:'0.78rem', color:'#94a3b8' }}>{b.anomaly_description}</div>
              </div>
            </motion.div>
          )}

          {/* Current Budget Card */}
          <div className="grid-3 stagger" style={{ marginBottom:'1.75rem' }}>
            <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.05 }} className="card" style={{ gridColumn:'1/3' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
                <div>
                  <h3 style={{ fontSize:'1rem', marginBottom:'0.2rem' }}>{MONTH_NAMES[b.month]} {b.year} Budget</h3>
                  <p style={{ fontSize:'0.78rem' }}>₹{b.spent_amount?.toFixed(0)} spent of ₹{b.total_budget?.toFixed(0)}</p>
                </div>
                <span className={`badge badge-${pct > 90 ? 'red' : pct > 70 ? 'yellow' : 'green'}`} style={{ fontSize:'0.8rem', padding:'0.3rem 0.75rem' }}>{pct.toFixed(0)}% used</span>
              </div>
              <div className="progress-bar" style={{ height:12, marginBottom:'1rem' }}>
                <motion.div className="progress-fill" initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:1.2, ease:'easeOut' }}
                  style={{ background: pct > 90 ? 'linear-gradient(90deg,#ef4444,#dc2626)' : pct > 70 ? 'linear-gradient(90deg,#f59e0b,#d97706)' : 'linear-gradient(90deg,#22c55e,#14b8a6)', height:12 }} />
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0.75rem' }}>
                {[['Budget','total_budget','#94a3b8'],['Spent','spent_amount','#ef4444'],['Remaining','remaining_amount','#22c55e']].map(([l,k,c]) => (
                  <div key={l} style={{ padding:'0.75rem', background:'rgba(255,255,255,0.03)', borderRadius:8, textAlign:'center' }}>
                    <div style={{ fontSize:'0.68rem', color:'#64748b', marginBottom:'0.25rem' }}>{l}</div>
                    <div style={{ fontWeight:700, color:c, fontSize:'1rem' }}>₹{b[k]?.toFixed(0)}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Category Donut */}
            <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.15 }} className="card">
              <h3 style={{ fontSize:'0.9rem', marginBottom:'0.75rem' }}>Spend by Category</h3>
              {catData.length > 0 ? (
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie data={catData} cx="50%" cy="50%" innerRadius={35} outerRadius={58} paddingAngle={3} dataKey="value">
                      {catData.map((_,i) => <Cell key={i} fill={PIE_COLORS[i%PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background:'#1a2235', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'#f8fafc', fontSize:11 }} formatter={v => [`₹${v}`,'']} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <div style={{ fontSize:'0.8rem', color:'#64748b', textAlign:'center', padding:'1rem' }}>No category data</div>}
            </motion.div>
          </div>

          {/* 6-Month Trend */}
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.25 }} className="card" style={{ marginBottom:'1.75rem' }}>
            <h3 style={{ fontSize:'1rem', marginBottom:'1rem' }}>6-Month Budget vs Spending</h3>
            {analytics.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={analytics} margin={{ left:-15 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="month" tick={{ fill:'#64748b', fontSize:11 }} />
                  <YAxis tick={{ fill:'#64748b', fontSize:11 }} />
                  <Tooltip contentStyle={{ background:'#1a2235', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'#f8fafc', fontSize:12 }} formatter={(v) => [`₹${v}`,'']} />
                  <Legend wrapperStyle={{ fontSize:12 }} />
                  <Bar dataKey="budget" name="Budget" fill="rgba(59,130,246,0.6)" radius={[4,4,0,0]} />
                  <Bar dataKey="spent" name="Spent" fill="rgba(239,68,68,0.8)" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="empty-state" style={{ padding:'1.5rem' }}>No historical data</div>}
          </motion.div>

          {/* Recent Expenses */}
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }} className="card">
            <h3 style={{ fontSize:'1rem', marginBottom:'1rem' }}>Recent Expenses</h3>
            {expenses.length === 0 ? (
              <div className="empty-state" style={{ padding:'1rem' }}>No expenses yet</div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
                {expenses.slice(0,10).map((e, i) => (
                  <div key={e.id} style={{ display:'flex', gap:'0.75rem', alignItems:'center', padding:'0.65rem 0.75rem', background:'rgba(255,255,255,0.02)', borderRadius:8 }}>
                    <div style={{ fontSize:'1rem' }}>{e.category === 'grocery' ? '🛒' : '💰'}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:600, fontSize:'0.8rem' }}>{e.description || e.category}</div>
                      <div style={{ fontSize:'0.68rem', color:'#64748b' }}>{new Date(e.date).toLocaleDateString('en-IN')} • {e.payment_method}</div>
                    </div>
                    <div style={{ fontWeight:700, color:'#ef4444', fontSize:'0.85rem' }}>₹{e.amount?.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </>
      )}

      {/* Create Budget Modal */}
      {showCreate && (
        <>
          <div onClick={() => setShowCreate(false)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', backdropFilter:'blur(6px)', zIndex:300 }} />
          <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }}
            style={{ position:'fixed', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:400, background:'#111827', borderRadius:20, padding:'2rem', border:'1px solid rgba(255,255,255,0.1)', zIndex:301 }}>
            <h3 style={{ marginBottom:'1.25rem' }}>Set Monthly Budget</h3>
            <form onSubmit={handleCreate} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <div className="grid-2">
                <div className="input-group"><label className="input-label">Month</label>
                  <select className="input" value={form.month} onChange={e=>setForm(f=>({...f,month:e.target.value}))}>
                    {MONTH_NAMES.slice(1).map((m,i) => <option key={i+1} value={i+1}>{m}</option>)}
                  </select>
                </div>
                <div className="input-group"><label className="input-label">Year</label><input className="input" type="number" value={form.year} onChange={e=>setForm(f=>({...f,year:e.target.value}))} /></div>
              </div>
              <div className="input-group"><label className="input-label">Total Budget (₹)</label><input className="input" type="number" value={form.total_budget} onChange={e=>setForm(f=>({...f,total_budget:e.target.value}))} required /></div>
              <div style={{ display:'flex', gap:'0.75rem' }}>
                <button type="button" onClick={() => setShowCreate(false)} className="btn btn-secondary" style={{ flex:1 }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex:1 }}>Create</button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </div>
  )
}
