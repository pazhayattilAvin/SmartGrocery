import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Package, Plus, Trash2, AlertTriangle, CheckCircle, Clock, RefreshCw, Upload } from 'lucide-react'
import { inventoryAPI, productsAPI, ocrAPI } from '../services/api'
import toast from 'react-hot-toast'

const STATUS_CONFIG = {
  fresh:         { label:'Fresh',         color:'#22c55e', bg:'rgba(34,197,94,0.1)',   icon:'✅' },
  use_soon:      { label:'Use Soon',      color:'#f59e0b', bg:'rgba(245,158,11,0.1)',  icon:'🕐' },
  expiring_soon: { label:'Expiring Soon', color:'#f97316', bg:'rgba(249,115,22,0.1)',  icon:'⚠️' },
  expired:       { label:'Expired',       color:'#ef4444', bg:'rgba(239,68,68,0.1)',   icon:'❌' },
  low:           { label:'Low Stock',     color:'#a855f7', bg:'rgba(168,85,247,0.1)',  icon:'📉' },
  depleted:      { label:'Depleted',      color:'#64748b', bg:'rgba(100,116,139,0.1)', icon:'📭' },
}

function ExpiryBar({ daysRemaining, totalDays = 14 }) {
  const pct = daysRemaining == null ? 50 : Math.max(0, Math.min(100, (daysRemaining / totalDays) * 100))
  const color = pct > 50 ? '#22c55e' : pct > 20 ? '#f59e0b' : '#ef4444'
  return (
    <div style={{ marginTop:'0.35rem' }}>
      <div className="progress-bar" style={{ height:5 }}>
        <div className="progress-fill" style={{ width:`${pct}%`, background:color }} />
      </div>
      <div style={{ fontSize:'0.65rem', color:'#64748b', marginTop:'0.2rem' }}>
        {daysRemaining == null ? 'No expiry set' : daysRemaining <= 0 ? 'Expired' : `${daysRemaining} day${daysRemaining !== 1 ? 's' : ''} remaining`}
      </div>
    </div>
  )
}

export default function Inventory() {
  const [items, setItems] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [showAdd, setShowAdd] = useState(false)
  const [products, setProducts] = useState([])
  const [addForm, setAddForm] = useState({ item_id:'', quantity:1, expiry_date:'', location:'pantry' })
  const [ocrFile, setOcrFile] = useState(null)
  const [ocrLoading, setOcrLoading] = useState(false)
  const [ocrResult, setOcrResult] = useState(null)

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [inv, sum] = await Promise.all([inventoryAPI.getAll(), inventoryAPI.summary()])
      setItems(inv.data); setSummary(sum.data)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchAll() }, [])
  useEffect(() => { productsAPI.getAll({ limit:100 }).then(r => setProducts(r.data)).catch(() => {}) }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    try {
      await inventoryAPI.add({ ...addForm, item_id: parseInt(addForm.item_id), quantity: parseFloat(addForm.quantity) })
      toast.success('Added to inventory!')
      setShowAdd(false); fetchAll()
    } catch (err) { toast.error(err.response?.data?.detail || 'Failed') }
  }

  const handleDelete = async (id) => {
    try { await inventoryAPI.remove(id); toast.success('Removed'); fetchAll() }
    catch { toast.error('Failed to remove') }
  }

  const handleOCR = async () => {
    if (!ocrFile) return
    setOcrLoading(true)
    try {
      const form = new FormData(); form.append('file', ocrFile)
      const res = await ocrAPI.scanBill(form)
      setOcrResult(res.data); toast.success(`Extracted ${res.data.total_detected} items!`)
    } catch { toast.error('OCR failed') } finally { setOcrLoading(false) }
  }

  const handleConfirmOCR = async () => {
    try {
      await ocrAPI.confirmItems(ocrResult.extracted_items)
      toast.success('Items added to inventory!'); setOcrResult(null); setOcrFile(null); fetchAll()
    } catch { toast.error('Failed') }
  }

  const filtered = filter === 'all' ? items : items.filter(i => i.status === filter)

  const FILTERS = [
    { key:'all', label:`All (${items.length})` },
    { key:'fresh', label:`Fresh (${items.filter(i=>i.status==='fresh').length})` },
    { key:'expiring_soon', label:`Expiring (${items.filter(i=>i.status==='expiring_soon'||i.status==='use_soon').length})` },
    { key:'expired', label:`Expired (${items.filter(i=>i.status==='expired').length})` },
  ]

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div>
            <h1 className="page-title">Virtual Inventory 📦</h1>
            <p className="page-subtitle">Track what you have at home with smart expiry monitoring</p>
          </div>
          <div style={{ display:'flex', gap:'0.75rem' }}>
            <button className="btn btn-secondary" onClick={() => document.getElementById('ocrInput').click()}>
              <Upload size={15}/> Scan Bill
            </button>
            <input id="ocrInput" type="file" accept="image/*,.pdf" style={{ display:'none' }}
              onChange={e => { setOcrFile(e.target.files[0]); handleOCR() }} />
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              <Plus size={15}/> Add Item
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid-4 stagger" style={{ marginBottom:'1.5rem' }}>
          {[
            { label:'Total Items', value: summary.total_items, color:'#3b82f6', icon:'📦' },
            { label:'Expiring Soon', value: summary.expiring_soon, color:'#f97316', icon:'⚠️' },
            { label:'Expired', value: summary.expired, color:'#ef4444', icon:'❌' },
            { label:'Fresh', value: summary.fresh, color:'#22c55e', icon:'✅' },
          ].map(s => (
            <div key={s.label} className="metric-card">
              <div className="metric-icon" style={{ background:`${s.color}15`, fontSize:'1.2rem' }}>{s.icon}</div>
              <div className="metric-value" style={{ color:s.color, fontSize:'1.6rem' }}>{s.value}</div>
              <div className="metric-label">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* OCR Result */}
      <AnimatePresence>
        {ocrResult && (
          <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
            style={{ padding:'1.25rem', borderRadius:12, background:'rgba(59,130,246,0.08)', border:'1px solid rgba(59,130,246,0.25)', marginBottom:'1.5rem' }}>
            <div style={{ fontWeight:700, marginBottom:'0.75rem', color:'#93c5fd' }}>📄 Detected {ocrResult.total_detected} items from bill</div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem', marginBottom:'0.75rem' }}>
              {ocrResult.extracted_items.map((it, i) => (
                <span key={i} className="badge badge-blue">{it.item_name} × {it.quantity} {it.unit}</span>
              ))}
            </div>
            <div style={{ display:'flex', gap:'0.75rem' }}>
              <button onClick={handleConfirmOCR} className="btn btn-primary btn-sm">✅ Add All to Inventory</button>
              <button onClick={() => setOcrResult(null)} className="btn btn-secondary btn-sm">Dismiss</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter tabs */}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.5rem', flexWrap:'wrap' }}>
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`btn btn-sm ${filter === f.key ? 'btn-primary' : 'btn-secondary'}`}>{f.label}</button>
        ))}
        <button onClick={fetchAll} className="btn btn-secondary btn-sm btn-icon"><RefreshCw size={14}/></button>
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="grid-3">{[...Array(9)].map((_,i) => <div key={i} className="skeleton" style={{ height:160, borderRadius:16 }} />)}</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">📦</div><h3>No items</h3><p>Add items to track your inventory</p></div>
      ) : (
        <div className="grid-3 stagger">
          {filtered.map(item => {
            const cfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.fresh
            return (
              <motion.div key={item.id} layout whileHover={{ y:-3 }}
                className={`card status-${item.status}`} style={{ borderRadius:14, cursor:'default' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.75rem' }}>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:700, fontSize:'0.9rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.item_name}</div>
                    {item.brand && <div style={{ fontSize:'0.7rem', color:'#64748b' }}>{item.brand}</div>}
                  </div>
                  <button onClick={() => handleDelete(item.id)} className="btn btn-ghost btn-icon" style={{ padding:'0.25rem', color:'#ef4444', flexShrink:0 }}>
                    <Trash2 size={13}/>
                  </button>
                </div>
                <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginBottom:'0.5rem' }}>
                  <span className="badge" style={{ background:cfg.bg, color:cfg.color, border:`1px solid ${cfg.color}30`, fontSize:'0.65rem' }}>
                    {cfg.icon} {cfg.label}
                  </span>
                  <span className="badge badge-gray">{item.quantity} {item.unit}</span>
                  <span className="badge badge-gray">{item.location}</span>
                </div>
                {item.purchase_date && <div style={{ fontSize:'0.68rem', color:'#64748b', marginBottom:'0.25rem' }}>Bought: {item.purchase_date}</div>}
                <ExpiryBar daysRemaining={item.days_remaining} />
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {showAdd && (
          <>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              onClick={() => setShowAdd(false)}
              style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', backdropFilter:'blur(6px)', zIndex:300 }} />
            <motion.div initial={{ opacity:0, scale:0.9, y:20 }} animate={{ opacity:1, scale:1, y:0 }} exit={{ opacity:0, scale:0.9 }}
              style={{ position:'fixed', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:440, background:'#111827', borderRadius:20, padding:'2rem', border:'1px solid rgba(255,255,255,0.1)', zIndex:301, boxShadow:'0 30px 80px rgba(0,0,0,0.7)' }}>
              <h3 style={{ marginBottom:'1.25rem' }}>Add to Inventory</h3>
              <form onSubmit={handleAdd} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                <div className="input-group">
                  <label className="input-label">Product</label>
                  <select className="input" value={addForm.item_id} onChange={e => setAddForm(f => ({...f, item_id:e.target.value}))} required>
                    <option value="">Select product...</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>)}
                  </select>
                </div>
                <div className="grid-2">
                  <div className="input-group">
                    <label className="input-label">Quantity</label>
                    <input className="input" type="number" min="0.1" step="0.1" value={addForm.quantity} onChange={e => setAddForm(f => ({...f, quantity:e.target.value}))} required />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Location</label>
                    <select className="input" value={addForm.location} onChange={e => setAddForm(f => ({...f, location:e.target.value}))}>
                      {['pantry','fridge','freezer','countertop','cabinet'].map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Expiry Date (optional)</label>
                  <input className="input" type="date" value={addForm.expiry_date} onChange={e => setAddForm(f => ({...f, expiry_date:e.target.value}))} />
                </div>
                <div style={{ display:'flex', gap:'0.75rem' }}>
                  <button type="button" onClick={() => setShowAdd(false)} className="btn btn-secondary" style={{ flex:1 }}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ flex:1 }}>Add Item</button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
