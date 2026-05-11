import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { LayoutDashboard, ShoppingBag, Package, Trash2, Edit2, Plus, RefreshCw } from 'lucide-react'
import { productsAPI, ordersAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('products')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  // Edit/Add Product state
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [formData, setFormData] = useState({
    name: '', brand: '', price: 0, mrp: 0, stock_quantity: 100, is_available: true,
    image_url: '', category_id: 1, unit: 'piece', weight: '', description: ''
  })

  if (user?.role !== 'admin' && !user?.is_admin) {
    return <Navigate to="/" replace />
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      if (tab === 'products') {
        const res = await productsAPI.getAll({ limit: 100 })
        setProducts(res.data)
      } else {
        const res = await ordersAPI.getAllAdmin()
        setOrders(res.data)
      }
    } catch (e) {
      toast.error('Failed to fetch admin data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [tab])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return
    try {
      await productsAPI.remove(id)
      toast.success('Product deleted')
      fetchData()
    } catch {
      toast.error('Delete failed')
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      if (editingItem) {
        await productsAPI.update(editingItem.id, formData)
        toast.success('Product updated')
      } else {
        await productsAPI.create(formData)
        toast.success('Product created')
      }
      setShowModal(false)
      fetchData()
    } catch {
      toast.error('Failed to save product')
    }
  }

  const openForm = (item = null) => {
    if (item) {
      setEditingItem(item)
      setFormData({ ...item })
    } else {
      setEditingItem(null)
      setFormData({
        name: '', brand: '', price: 0, mrp: 0, stock_quantity: 100, is_available: true,
        image_url: '', category_id: 1, unit: 'piece', weight: '', description: ''
      })
    }
    setShowModal(true)
  }

  return (
    <div className="page" style={{ position: 'relative' }}>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <h1 className="page-title">Admin Dashboard 👑</h1>
          <p className="page-subtitle">Manage products and view system-wide orders</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
        <button onClick={() => setTab('products')} className={`btn ${tab === 'products' ? 'btn-primary' : 'btn-secondary'}`}>
          <Package size={16} /> Manage Products
        </button>
        <button onClick={() => setTab('orders')} className={`btn ${tab === 'orders' ? 'btn-primary' : 'btn-secondary'}`}>
          <ShoppingBag size={16} /> All Orders
        </button>
      </div>

      {loading ? (
        <div style={{ display:'flex', justifyContent:'center', padding:'3rem' }}>
          <RefreshCw className="spinner" />
        </div>
      ) : tab === 'products' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button onClick={() => openForm()} className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
            <Plus size={16} /> Add Product
          </button>
          
          <div style={{ overflowX: 'auto', background: 'rgba(0,0,0,0.2)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ padding: '1rem' }}>ID</th>
                  <th style={{ padding: '1rem' }}>Name</th>
                  <th style={{ padding: '1rem' }}>Price</th>
                  <th style={{ padding: '1rem' }}>Stock</th>
                  <th style={{ padding: '1rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem', color: '#94a3b8' }}>#{p.id}</td>
                    <td style={{ padding: '1rem', fontWeight: 600 }}>{p.name}</td>
                    <td style={{ padding: '1rem' }}>₹{p.price}</td>
                    <td style={{ padding: '1rem' }}>{p.stock_quantity}</td>
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => openForm(p)} className="btn btn-sm btn-secondary"><Edit2 size={14}/></button>
                      <button onClick={() => handleDelete(p.id)} className="btn btn-sm" style={{ background: '#ef4444', color: '#fff', border: 'none' }}><Trash2 size={14}/></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div style={{ overflowX: 'auto', background: 'rgba(0,0,0,0.2)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <th style={{ padding: '1rem' }}>Order #</th>
                <th style={{ padding: '1rem' }}>User ID</th>
                <th style={{ padding: '1rem' }}>Items</th>
                <th style={{ padding: '1rem' }}>Total</th>
                <th style={{ padding: '1rem' }}>Status</th>
                <th style={{ padding: '1rem' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem', fontWeight: 600 }}>{o.order_number}</td>
                  <td style={{ padding: '1rem' }}>User #{o.user_id}</td>
                  <td style={{ padding: '1rem' }}>{o.items_count}</td>
                  <td style={{ padding: '1rem', color: '#22c55e', fontWeight: 600 }}>₹{o.final_amount}</td>
                  <td style={{ padding: '1rem' }}>
                    <span className="badge" style={{ background: o.status === 'delivered' ? 'rgba(34,197,94,0.2)' : 'rgba(148,163,184,0.2)' }}>
                      {o.status.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', color: '#94a3b8' }}>{new Date(o.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Form Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} 
            style={{ width: '100%', maxWidth: 500, background: '#111827', borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{editingItem ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>✕</button>
            </div>
            <form onSubmit={handleSave} style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '70vh', overflowY: 'auto' }}>
              <div className="input-group">
                <label className="input-label">Product Name</label>
                <input required className="input" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Price (₹)</label>
                  <input required type="number" step="0.01" className="input" value={formData.price} onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})} />
                </div>
                <div className="input-group">
                  <label className="input-label">MRP (₹)</label>
                  <input type="number" step="0.01" className="input" value={formData.mrp} onChange={e => setFormData({...formData, mrp: parseFloat(e.target.value)})} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Stock Quantity</label>
                  <input required type="number" className="input" value={formData.stock_quantity} onChange={e => setFormData({...formData, stock_quantity: parseInt(e.target.value)})} />
                </div>
                <div className="input-group">
                  <label className="input-label">Unit</label>
                  <input required className="input" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Image URL</label>
                <input className="input" value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '1rem' }}>
                Save Product
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
