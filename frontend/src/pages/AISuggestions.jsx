import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Brain, TrendingUp, Zap, RefreshCw, ShoppingCart, AlertTriangle, Lightbulb, ArrowRight } from 'lucide-react'
import { aiAPI } from '../services/api'
import { useCart } from '../context/CartContext'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const REASON_ICONS = {
  frequency: '🔄', expiry_soon: '⚡', seasonal: '🍂', budget_save: '💰',
}
const URGENCY_COLOR = { critical:'#ef4444', soon:'#f59e0b', upcoming:'#22c55e' }

export default function AISuggestions() {
  const [recs, setRecs] = useState([])
  const [predictions, setPredictions] = useState([])
  const [insights, setInsights] = useState([])
  const [depletion, setDepletion] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('recs')
  const { addItem } = useCart()

  const loadAll = async () => {
    setLoading(true)
    try {
      const [r, p, i, d] = await Promise.all([
        aiAPI.recommendations(), aiAPI.predictions(), aiAPI.insights(), aiAPI.depletionStatus()
      ])
      setRecs(r.data); setPredictions(p.data); setInsights(i.data); setDepletion(d.data)
    } catch {} finally { setLoading(false) }
  }
  useEffect(() => { loadAll() }, [])

  const TABS = [
    { key:'recs', label:'Recommendations', count: recs.length },
    { key:'predictions', label:'Predictions', count: predictions.length },
    { key:'insights', label:'Behavioral Insights', count: insights.length },
    { key:'depletion', label:'Stock Depletion', count: depletion.length },
  ]

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div>
            <h1 className="page-title" style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
              <span style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:42, height:42, borderRadius:12, background:'rgba(168,85,247,0.15)' }}><Brain size={22} color="#a855f7"/></span>
              AI Intelligence Panel
            </h1>
            <p className="page-subtitle">Adaptive predictions based on your 6-month purchase patterns</p>
          </div>
          <button onClick={loadAll} className="btn btn-secondary"><RefreshCw size={15}/> Refresh</button>
        </div>
      </div>

      {/* Tab Bar */}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.75rem', overflowX:'auto', paddingBottom:'0.25rem' }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`btn btn-sm ${tab === t.key ? 'btn-primary' : 'btn-secondary'}`} style={{ flexShrink:0 }}>
            {t.label} {t.count > 0 && <span className="badge badge-green" style={{ fontSize:'0.6rem', padding:'0.1rem 0.4rem', marginLeft:'0.25rem' }}>{t.count}</span>}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid-2">{[...Array(6)].map((_,i) => <div key={i} className="skeleton" style={{ height:120, borderRadius:14 }} />)}</div>
      ) : (
        <>
          {/* RECOMMENDATIONS */}
          {tab === 'recs' && (
            recs.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">🧠</div><h3>No recommendations yet</h3><p>Make more purchases to unlock AI suggestions</p></div>
            ) : (
              <div className="grid-2 stagger">
                {recs.map((rec, i) => (
                  <motion.div key={i} initial={{ opacity:0, y:15 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.06 }}
                    style={{ background:'#111827', border:'1px solid rgba(168,85,247,0.15)', borderRadius:14, padding:'1.25rem' }}>
                    <div style={{ display:'flex', gap:'0.75rem', alignItems:'flex-start', marginBottom:'0.75rem' }}>
                      <div style={{ fontSize:'1.5rem', flexShrink:0 }}>{REASON_ICONS[rec.reason_code] || '💡'}</div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:700, fontSize:'0.9rem', marginBottom:'0.2rem' }}>{rec.item_name}</div>
                        <div style={{ fontSize:'0.75rem', color:'#94a3b8', lineHeight:1.4 }}>{rec.reason}</div>
                      </div>
                      {rec.price && <div style={{ fontWeight:700, color:'#22c55e', fontSize:'0.9rem' }}>₹{rec.price}</div>}
                    </div>
                    <div style={{ display:'flex', gap:'0.5rem', alignItems:'center' }}>
                      <div style={{ flex:1 }}>
                        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.2rem' }}>
                          <span style={{ fontSize:'0.68rem', color:'#64748b' }}>Confidence</span>
                          <span style={{ fontSize:'0.68rem', fontWeight:600, color:'#a855f7' }}>{(rec.confidence_score*100).toFixed(0)}%</span>
                        </div>
                        <div className="progress-bar" style={{ height:4 }}>
                          <div className="progress-fill" style={{ width:`${rec.confidence_score*100}%`, background:'linear-gradient(90deg,#a855f7,#3b82f6)' }} />
                        </div>
                      </div>
                      <button onClick={() => addItem({ id:rec.item_id, name:rec.item_name, price:rec.price||0, unit:rec.suggested_unit||'pcs' }, rec.suggested_quantity||1)}
                        className="btn btn-primary btn-sm"><ShoppingCart size={12}/> Add</button>
                    </div>
                    <div style={{ fontSize:'0.68rem', color:'#64748b', marginTop:'0.4rem' }}>
                      Suggested qty: <strong style={{ color:'#f8fafc' }}>{rec.suggested_quantity} {rec.suggested_unit || 'units'}</strong>
                      <span className={`badge badge-${rec.priority >= 9 ? 'red' : rec.priority >= 6 ? 'yellow' : 'gray'}`} style={{ marginLeft:'0.5rem', fontSize:'0.6rem' }}>
                        P{rec.priority}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )
          )}

          {/* PREDICTIONS */}
          {tab === 'predictions' && (
            predictions.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">📅</div><h3>Making predictions...</h3><p>Need more purchase history to predict</p></div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                {predictions.map((p, i) => (
                  <motion.div key={i} initial={{ opacity:0, x:-15 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.04 }}
                    style={{ display:'flex', gap:'1rem', alignItems:'center', padding:'1rem 1.25rem', background:'#111827', borderRadius:12, border:`1px solid ${URGENCY_COLOR[p.urgency] || '#22c55e'}20` }}>
                    <div style={{ width:48, height:48, borderRadius:10, background:`${URGENCY_COLOR[p.urgency]}15`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <TrendingUp size={20} color={URGENCY_COLOR[p.urgency]} />
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:600, fontSize:'0.875rem', marginBottom:'0.2rem' }}>{p.item_name}</div>
                      <div style={{ fontSize:'0.72rem', color:'#94a3b8' }}>
                        Avg every <strong>{p.avg_days_between}d</strong> • Last bought {p.last_purchased ? new Date(p.last_purchased).toLocaleDateString('en-IN') : 'N/A'}
                      </div>
                    </div>
                    <div style={{ textAlign:'right', flexShrink:0 }}>
                      <div style={{ fontWeight:700, color:URGENCY_COLOR[p.urgency], fontSize:'0.875rem' }}>
                        {p.days_until_needed <= 0 ? '🚨 Due NOW' : p.days_until_needed === 1 ? '⚡ Tomorrow' : `In ${p.days_until_needed} days`}
                      </div>
                      <div style={{ fontSize:'0.68rem', color:'#64748b' }}>{new Date(p.next_predicted).toLocaleDateString('en-IN')}</div>
                    </div>
                    <span className={`badge badge-${p.urgency === 'critical' ? 'red' : p.urgency === 'soon' ? 'yellow' : 'green'}`} style={{ flexShrink:0 }}>
                      {p.urgency}
                    </span>
                  </motion.div>
                ))}
              </div>
            )
          )}

          {/* INSIGHTS */}
          {tab === 'insights' && (
            insights.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">🔍</div><h3>Building insights...</h3><p>Keep shopping for behavioral analysis</p></div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                {insights.map((ins, i) => (
                  <motion.div key={i} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:i*0.07 }}
                    style={{ display:'flex', gap:'1rem', padding:'1.25rem', background:'#111827', borderRadius:12,
                      border:`1px solid ${ins.severity==='warning'?'rgba(239,68,68,0.25)':ins.severity==='tip'?'rgba(34,197,94,0.2)':'rgba(59,130,246,0.2)'}` }}>
                    <div style={{ fontSize:'1.4rem' }}>
                      {ins.severity === 'warning' ? '⚠️' : ins.severity === 'tip' ? '💡' : 'ℹ️'}
                    </div>
                    <div>
                      <div style={{ fontWeight:600, fontSize:'0.875rem', marginBottom:'0.25rem' }}>{ins.type.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</div>
                      <div style={{ fontSize:'0.8rem', color:'#94a3b8', lineHeight:1.5 }}>{ins.message}</div>
                    </div>
                    <span className={`badge badge-${ins.severity==='warning'?'red':ins.severity==='tip'?'green':'blue'}`} style={{ marginLeft:'auto', flexShrink:0, alignSelf:'flex-start' }}>
                      {ins.severity}
                    </span>
                  </motion.div>
                ))}
              </div>
            )
          )}

          {/* DEPLETION */}
          {tab === 'depletion' && (
            depletion.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">📊</div><h3>No depletion data</h3></div>
            ) : (
              <div className="grid-2 stagger">
                {depletion.slice(0,12).map((d, i) => (
                  <motion.div key={i} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:i*0.05 }}
                    style={{ padding:'1rem', background:'#111827', borderRadius:12, border:'1px solid rgba(255,255,255,0.07)' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.6rem' }}>
                      <span style={{ fontWeight:600, fontSize:'0.85rem' }}>{d.item_name}</span>
                      <span className={`badge badge-${d.status==='critical'?'red':d.status==='warning'?'yellow':'green'}`} style={{ fontSize:'0.62rem' }}>{d.label}</span>
                    </div>
                    <div className="progress-bar">
                      <motion.div className="progress-fill" initial={{ width:0 }} animate={{ width:`${d.depletion_percent}%` }} transition={{ duration:0.8, delay:i*0.05 }}
                        style={{ background: d.depletion_percent > 80 ? 'linear-gradient(90deg,#ef4444,#dc2626)' : d.depletion_percent > 50 ? 'linear-gradient(90deg,#f59e0b,#d97706)' : 'linear-gradient(90deg,#22c55e,#14b8a6)' }} />
                    </div>
                    <div style={{ fontSize:'0.68rem', color:'#64748b', marginTop:'0.3rem' }}>{d.depletion_percent}% consumed</div>
                  </motion.div>
                ))}
              </div>
            )
          )}
        </>
      )}
    </div>
  )
}
