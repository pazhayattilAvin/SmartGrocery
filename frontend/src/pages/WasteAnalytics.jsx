import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Trash2, TrendingDown, AlertTriangle, Lightbulb, Plus } from 'lucide-react'
import { wasteAPI } from '../services/api'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts'
import toast from 'react-hot-toast'

const PIE_COLORS = ['#ef4444','#f97316','#f59e0b','#22c55e','#3b82f6','#a855f7']

export default function WasteAnalytics() {
  const [analytics, setAnalytics] = useState(null)
  const [logs, setLogs] = useState([])
  const [alerts, setAlerts] = useState([])
  const [tips, setTips] = useState([])
  const [loading, setLoading] = useState(true)
  const [showLog, setShowLog] = useState(false)
  const [form, setForm] = useState({ item_name:'', quantity_wasted:1, unit:'kg', estimated_value:'', reason:'expired', category:'Vegetables', waste_date:'' })

  const loadAll = async () => {
    setLoading(true)
    try {
      const [a, l, al, t] = await Promise.all([
        wasteAPI.analytics(), wasteAPI.getLogs(), wasteAPI.expiringAlerts(), wasteAPI.optimizationTips()
      ])
      setAnalytics(a.data); setLogs(l.data); setAlerts(al.data); setTips(t.data)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { loadAll() }, [])

  const handleLog = async (e) => {
    e.preventDefault()
    try {
      const res = await wasteAPI.log({ ...form, quantity_wasted: parseFloat(form.quantity_wasted), estimated_value: parseFloat(form.estimated_value) || 0 })
      toast.success('Waste logged!')
      setShowLog(false); loadAll()
    } catch { toast.error('Failed') }
  }

  const reasonData = analytics?.by_reason ? Object.entries(analytics.by_reason).map(([k,v]) => ({ name: k, value: Math.round(v) })) : []
  const catData = analytics?.by_category ? Object.entries(analytics.by_category).map(([k,v]) => ({ name: k.substring(0,10), value: Math.round(v) })).slice(0,7) : []
  const monthlyData = analytics?.monthly_trend || []

  const SEVERITY_COLOR = { critical:'#ef4444', high:'#f97316', medium:'#f59e0b' }

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div>
            <h1 className="page-title">Waste Analytics ♻️</h1>
            <p className="page-subtitle">Track food waste, identify patterns, and reduce household losses</p>
          </div>
          <button onClick={() => setShowLog(true)} className="btn btn-primary"><Plus size={15}/> Log Waste</button>
        </div>
      </div>

      {/* Expiring Alerts */}
      {alerts.length > 0 && (
        <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }}
          style={{ padding:'1rem 1.25rem', borderRadius:12, background:'rgba(249,115,22,0.08)', border:'1px solid rgba(249,115,22,0.25)', marginBottom:'1.5rem' }}>
          <div style={{ fontWeight:700, color:'#fb923c', marginBottom:'0.6rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <AlertTriangle size={16}/> {alerts.length} items expiring soon!
          </div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem' }}>
            {alerts.map((a, i) => (
              <span key={i} className="badge" style={{ background:SEVERITY_COLOR[a.severity]+'20', color:SEVERITY_COLOR[a.severity], border:`1px solid ${SEVERITY_COLOR[a.severity]}30`, fontSize:'0.7rem' }}>
                {a.item_name} — {a.days_left <= 0 ? 'EXPIRED' : `${a.days_left}d left`}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* KPI Cards */}
      {analytics && (
        <div className="grid-4 stagger" style={{ marginBottom:'1.75rem' }}>
          {[
            { label:'Total Waste Value', value:`₹${analytics.total_waste_value?.toFixed(0)}`, icon:'💸', color:'#ef4444' },
            { label:'Items Wasted', value: analytics.total_waste_items, icon:'🗑️', color:'#f97316' },
            { label:'Avg Weekly Loss', value:`₹${analytics.avg_weekly_waste?.toFixed(0)}`, icon:'📉', color:'#f59e0b' },
            { label:'Top Wasted', value: analytics.top_wasted_item?.split(' ')[0] || 'N/A', icon:'🔝', color:'#a855f7' },
          ].map(k => (
            <div key={k.label} className="metric-card">
              <div className="metric-icon" style={{ background:`${k.color}15`, fontSize:'1.3rem' }}>{k.icon}</div>
              <div className="metric-value" style={{ color:k.color, fontSize:'1.5rem' }}>{k.value}</div>
              <div className="metric-label">{k.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom:'1.75rem' }}>
        {/* Monthly Trend */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }} className="card">
          <h3 style={{ fontSize:'1rem', marginBottom:'1rem' }}>Monthly Waste Trend (₹)</h3>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={monthlyData} margin={{ left:-20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill:'#64748b', fontSize:11 }} />
                <YAxis tick={{ fill:'#64748b', fontSize:11 }} />
                <Tooltip contentStyle={{ background:'#1a2235', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'#f8fafc', fontSize:12 }} formatter={(v) => [`₹${v}`, 'Waste']} />
                <Bar dataKey="value" fill="#ef4444" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="empty-state" style={{ padding:'1rem' }}>No monthly data</div>}
        </motion.div>

        {/* By Reason Pie */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }} className="card">
          <h3 style={{ fontSize:'1rem', marginBottom:'1rem' }}>Waste by Reason</h3>
          {reasonData.length > 0 ? (
            <div style={{ display:'flex', gap:'1rem', alignItems:'center' }}>
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie data={reasonData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={3} dataKey="value">
                    {reasonData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background:'#1a2235', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'#f8fafc', fontSize:11 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex:1 }}>
                {reasonData.map((d, i) => (
                  <div key={d.name} style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.4rem' }}>
                    <div style={{ width:10, height:10, borderRadius:3, background:PIE_COLORS[i % PIE_COLORS.length], flexShrink:0 }}/>
                    <span style={{ fontSize:'0.72rem', color:'#94a3b8', flex:1 }}>{d.name}</span>
                    <span style={{ fontSize:'0.72rem', fontWeight:600, color:'#f8fafc' }}>₹{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <div className="empty-state" style={{ padding:'1rem' }}>No data</div>}
        </motion.div>
      </div>

      {/* Optimization Tips */}
      {tips.length > 0 && (
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }} className="card" style={{ marginBottom:'1.75rem' }}>
          <h3 style={{ fontSize:'1rem', marginBottom:'1rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <Lightbulb size={18} color="#f59e0b"/> Optimization Strategies
          </h3>
          <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
            {tips.map((tip, i) => (
              <div key={i} style={{ display:'flex', gap:'0.75rem', padding:'0.75rem', borderRadius:10, background:'rgba(245,158,11,0.06)', border:'1px solid rgba(245,158,11,0.15)' }}>
                <span style={{ fontSize:'0.8rem' }}>💡</span>
                <div style={{ flex:1, fontSize:'0.82rem', color:'#f8fafc', lineHeight:1.5 }}>{tip.tip}</div>
                <span className={`badge badge-${tip.impact === 'critical' ? 'red' : tip.impact === 'high' ? 'yellow' : 'green'}`} style={{ fontSize:'0.62rem', flexShrink:0, alignSelf:'flex-start' }}>
                  {tip.impact}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Recent Logs */}
      <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.45 }} className="card">
        <h3 style={{ fontSize:'1rem', marginBottom:'1rem' }}>Recent Waste Logs</h3>
        {logs.length === 0 ? (
          <div className="empty-state" style={{ padding:'1.5rem' }}><div className="empty-icon">✅</div><h3>No waste logged!</h3><p>Great job reducing food waste</p></div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
            {logs.slice(0,8).map((log, i) => (
              <div key={log.id} style={{ display:'flex', gap:'1rem', alignItems:'center', padding:'0.75rem', background:'rgba(255,255,255,0.02)', borderRadius:8 }}>
                <div style={{ fontSize:'1.1rem' }}>{log.reason === 'expired' ? '❌' : log.reason === 'over_purchased' ? '📦' : '🗑️'}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600, fontSize:'0.82rem' }}>{log.item_name}</div>
                  <div style={{ fontSize:'0.7rem', color:'#94a3b8' }}>{log.quantity_wasted} {log.unit} • {log.reason} • {log.category}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontWeight:600, color:'#ef4444', fontSize:'0.82rem' }}>₹{log.estimated_value?.toFixed(0)}</div>
                  <div style={{ fontSize:'0.68rem', color:'#64748b' }}>{log.waste_date}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Log Waste Modal */}
      {showLog && (
        <>
          <div onClick={() => setShowLog(false)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', backdropFilter:'blur(6px)', zIndex:300 }} />
          <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }}
            style={{ position:'fixed', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:440, background:'#111827', borderRadius:20, padding:'2rem', border:'1px solid rgba(255,255,255,0.1)', zIndex:301 }}>
            <h3 style={{ marginBottom:'1.25rem' }}>Log Food Waste</h3>
            <form onSubmit={handleLog} style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
              <div className="input-group"><label className="input-label">Item Name</label><input className="input" value={form.item_name} onChange={e=>setForm(f=>({...f,item_name:e.target.value}))} required /></div>
              <div className="grid-2">
                <div className="input-group"><label className="input-label">Quantity</label><input className="input" type="number" value={form.quantity_wasted} onChange={e=>setForm(f=>({...f,quantity_wasted:e.target.value}))} /></div>
                <div className="input-group"><label className="input-label">Unit</label>
                  <select className="input" value={form.unit} onChange={e=>setForm(f=>({...f,unit:e.target.value}))}>
                    {['kg','g','L','ml','pcs','bunch'].map(u=><option key={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="input-group"><label className="input-label">Est. Value (₹)</label><input className="input" type="number" value={form.estimated_value} onChange={e=>setForm(f=>({...f,estimated_value:e.target.value}))} /></div>
                <div className="input-group"><label className="input-label">Reason</label>
                  <select className="input" value={form.reason} onChange={e=>setForm(f=>({...f,reason:e.target.value}))}>
                    {['expired','over_purchased','spoiled','forgotten'].map(r=><option key={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              <div className="input-group"><label className="input-label">Date</label><input className="input" type="date" value={form.waste_date} onChange={e=>setForm(f=>({...f,waste_date:e.target.value}))} /></div>
              <div style={{ display:'flex', gap:'0.75rem' }}>
                <button type="button" onClick={() => setShowLog(false)} className="btn btn-secondary" style={{ flex:1 }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex:1 }}>Log Waste</button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </div>
  )
}
