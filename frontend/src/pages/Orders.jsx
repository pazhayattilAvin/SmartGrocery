import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ClipboardList, ChevronDown, ChevronUp, Truck, RefreshCw } from 'lucide-react'
import { ordersAPI } from '../services/api'
import toast from 'react-hot-toast'

const STATUS_CONFIG = {
  pending:    { label: 'Pending',    color: '#94a3b8', bg: 'rgba(148,163,184,0.12)', icon: '⏳', step: 0 },
  confirmed:  { label: 'Confirmed',  color: '#3b82f6', bg: 'rgba(59,130,246,0.12)',  icon: '✅', step: 1 },
  processing: { label: 'Processing', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  icon: '⚙️', step: 2 },
  shipped:    { label: 'Shipped',    color: '#a855f7', bg: 'rgba(168,85,247,0.12)',  icon: '🚚', step: 3 },
  delivered:  { label: 'Delivered',  color: '#22c55e', bg: 'rgba(34,197,94,0.12)',   icon: '📦', step: 4 },
  cancelled:  { label: 'Cancelled',  color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   icon: '❌', step: -1 },
}

const FLOW = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']

function StatusTimeline({ status }) {
  const currentStep = STATUS_CONFIG[status]?.step ?? 0
  if (status === 'cancelled') return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem',
      padding: '0.5rem 0.85rem', borderRadius: 8, background: 'rgba(239,68,68,0.08)',
      border: '1px solid rgba(239,68,68,0.2)', fontSize: '0.78rem', color: '#ef4444' }}>
      ❌ Order Cancelled
    </div>
  )
  return (
    <div style={{ marginTop: '1rem', padding: '0.75rem 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
        {/* Connector line */}
        <div style={{ position: 'absolute', top: 14, left: '8%', right: '8%', height: 2, background: 'rgba(255,255,255,0.08)', zIndex: 0 }} />
        <div style={{ position: 'absolute', top: 14, left: '8%', height: 2, zIndex: 1,
          width: `${Math.max(0, (currentStep / (FLOW.length - 1)) * 84)}%`,
          background: 'linear-gradient(90deg,#22c55e,#14b8a6)', transition: 'width 0.6s ease' }} />
        {FLOW.map((s, i) => {
          const cfg = STATUS_CONFIG[s]
          const done = i <= currentStep
          return (
            <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, zIndex: 2, flex: 1 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%',
                background: done ? cfg.color : 'rgba(255,255,255,0.07)',
                border: `2px solid ${done ? cfg.color : 'rgba(255,255,255,0.12)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.75rem', transition: 'all 0.3s',
                boxShadow: done ? `0 0 12px ${cfg.color}60` : 'none' }}>
                {done ? '✓' : <span style={{ opacity: 0.3 }}>○</span>}
              </div>
              <div style={{ fontSize: '0.6rem', color: done ? cfg.color : '#64748b',
                fontWeight: done ? 700 : 400, textAlign: 'center', whiteSpace: 'nowrap' }}>
                {cfg.label}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function OrderCard({ order, onStatusChange }) {
  const [expanded, setExpanded] = useState(false)
  const [updating, setUpdating] = useState(false)
  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending

  const nextStatus = {
    confirmed: 'processing', processing: 'shipped',
    shipped: 'delivered', pending: 'confirmed'
  }[order.status]

  const handleAdvance = async (e) => {
    e.stopPropagation()
    if (!nextStatus) return
    setUpdating(true)
    try {
      await ordersAPI.updateStatus(order.id, nextStatus)
      toast.success(`Order moved to ${STATUS_CONFIG[nextStatus].label}`)
      onStatusChange(order.id, nextStatus)
    } catch {
      toast.error('Could not update status')
    } finally { setUpdating(false) }
  }

  return (
    <motion.div layout className="card" style={{ marginBottom: '0.75rem' }}>
      {/* Header row */}
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div style={{ width: 48, height: 48, borderRadius: 12, background: cfg.bg,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>
          {cfg.icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', fontFamily: "'Space Grotesk',sans-serif" }}>
              #{order.order_number}
            </span>
            <span className="badge" style={{ background: cfg.bg, color: cfg.color,
              border: `1px solid ${cfg.color}40`, fontSize: '0.65rem' }}>{cfg.label}</span>
            <span className="badge badge-gray" style={{ fontSize: '0.65rem' }}>
              {order.payment_method?.toUpperCase()}
            </span>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>
            {new Date(order.created_at).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric',
              hour: '2-digit', minute: '2-digit'
            })}
            <span style={{ margin: '0 0.4rem' }}>•</span>{order.items_count} items
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontWeight: 800, color: '#22c55e', fontSize: '1rem' }}>
            ₹{order.final_amount?.toFixed(2)}
          </div>
          {order.estimated_delivery && order.status !== 'delivered' && (
            <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: '0.2rem' }}>
              <Truck size={10} style={{ display: 'inline', marginRight: 3 }} />
              {new Date(order.estimated_delivery).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </div>
          )}
          {order.delivered_at && (
            <div style={{ fontSize: '0.68rem', color: '#22c55e', marginTop: '0.2rem' }}>
              ✓ {new Date(order.delivered_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </div>
          )}
        </div>
        {nextStatus && (
          <button onClick={handleAdvance} disabled={updating}
            className="btn btn-sm btn-secondary" style={{ flexShrink: 0, fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>
            {updating ? <span className="spinner" style={{ width: 12, height: 12 }} /> : `→ ${STATUS_CONFIG[nextStatus].label}`}
          </button>
        )}
        <button onClick={() => setExpanded(v => !v)} className="btn btn-ghost btn-icon"
          style={{ padding: '0.35rem', flexShrink: 0 }}>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {/* Status timeline — always visible */}
      <StatusTimeline status={order.status} />

      {/* Expand: items + address */}
      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ marginBottom: '0.75rem' }}>
                <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, marginBottom: '0.4rem', letterSpacing: '0.05em' }}>
                  ORDER ITEMS
                </div>
                {order.items?.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '0.4rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span style={{ fontSize: '0.8rem', color: '#f8fafc' }}>{item.name}</span>
                    <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>×{item.qty}</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#22c55e' }}>₹{item.price?.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', flexWrap: 'wrap' }}>
                {order.delivery_address && (
                  <div style={{ flex: 1 }}>
                    <span style={{ color: '#64748b', fontWeight: 600 }}>DELIVERY: </span>
                    <span style={{ color: '#94a3b8' }}>{order.delivery_address}</span>
                  </div>
                )}
                <div style={{ display: 'flex', gap: '1rem', color: '#64748b' }}>
                  <span>Tax: <strong style={{ color: '#f8fafc' }}>₹{order.tax_amount?.toFixed(2) ?? '0.00'}</strong></span>
                  {order.delivery_charge > 0
                    ? <span>Delivery: <strong style={{ color: '#f8fafc' }}>₹{order.delivery_charge?.toFixed(2)}</strong></span>
                    : <span style={{ color: '#22c55e' }}>Free Delivery</span>
                  }
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const fetchOrders = () => {
    setLoading(true)
    ordersAPI.getAll()
      .then(r => setOrders(r.data))
      .catch(() => toast.error('Could not load orders'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchOrders() }, [])

  const handleStatusChange = (orderId, newStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o))
  }

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)
  const delivered   = orders.filter(o => o.status === 'delivered')
  const inProgress  = orders.filter(o => ['confirmed', 'processing', 'shipped'].includes(o.status))
  const totalSpent  = delivered.reduce((s, o) => s + (o.final_amount || 0), 0)

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title">Orders & History 📋</h1>
            <p className="page-subtitle">Track all your grocery orders in one place</p>
          </div>
          <button onClick={fetchOrders} className="btn btn-secondary">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid-4 stagger" style={{ marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Orders',  value: orders.length,        color: '#3b82f6', icon: '📦' },
          { label: 'Delivered',     value: delivered.length,     color: '#22c55e', icon: '✅' },
          { label: 'In Progress',   value: inProgress.length,    color: '#f59e0b', icon: '🚚' },
          { label: 'Total Spent',   value: `₹${totalSpent.toFixed(0)}`, color: '#a855f7', icon: '💰' },
        ].map(s => (
          <div key={s.label} className="metric-card">
            <div className="metric-icon" style={{ background: `${s.color}15`, fontSize: '1.2rem' }}>{s.icon}</div>
            <div className="metric-value" style={{ color: s.color, fontSize: '1.5rem' }}>{s.value}</div>
            <div className="metric-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Status Filter */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('all')}>All ({orders.length})</button>
        {Object.entries(STATUS_CONFIG).map(([k, v]) => {
          const cnt = orders.filter(o => o.status === k).length
          return (
            <button key={k} onClick={() => setFilter(k)}
              className={`btn btn-sm ${filter === k ? 'btn-primary' : 'btn-secondary'}`}>
              {v.icon} {v.label} {cnt > 0 && <span style={{ marginLeft: 3, opacity: 0.7 }}>({cnt})</span>}
            </button>
          )
        })}
      </div>

      {loading ? (
        <div>{[...Array(4)].map((_, i) =>
          <div key={i} className="skeleton" style={{ height: 120, borderRadius: 14, marginBottom: '0.75rem' }} />
        )}</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No orders found</h3>
          <p>{filter === 'all' ? 'Start shopping to see your orders here' : `No ${filter} orders yet`}</p>
        </div>
      ) : (
        <div>
          {filtered.map(o => (
            <OrderCard key={o.id} order={o} onStatusChange={handleStatusChange} />
          ))}
        </div>
      )}
    </div>
  )
}
