import React, { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, ShoppingCart, Star, Tag, ChevronDown, Info, X, TrendingUp } from 'lucide-react'
import { productsAPI } from '../services/api'
import { useCart } from '../context/CartContext'
import { useSearchParams } from 'react-router-dom'

const SORT_OPTIONS = [
  { value: 'name', label: 'Name A-Z' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
]

function ProductCard({ item, onView }) {
  const { addItem } = useCart()
  const [qty, setQty] = useState(1)
  const discount = item.mrp ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}
      style={{ background:'#111827', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, overflow:'hidden', display:'flex', flexDirection:'column' }}>
      <div style={{ height:140, background:'linear-gradient(135deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'3rem', position:'relative' }}>
        🛒
        {discount > 0 && <span className="badge badge-green" style={{ position:'absolute', top:10, left:10 }}>{discount}% OFF</span>}
        {item.stock_quantity < 20 && <span className="badge badge-red" style={{ position:'absolute', top:10, right:10 }}>Low Stock</span>}
      </div>
      <div style={{ padding:'1rem', flex:1, display:'flex', flexDirection:'column', gap:'0.5rem' }}>
        <div>
          <div style={{ fontWeight:600, fontSize:'0.875rem', color:'#f8fafc', marginBottom:'0.2rem', lineHeight:1.3 }}>{item.name}</div>
          {item.brand && <div style={{ fontSize:'0.72rem', color:'#64748b' }}>{item.brand}</div>}
          <div style={{ fontSize:'0.72rem', color:'#94a3b8', marginTop:'0.2rem' }}>{item.unit} {item.weight && `• ${item.weight}`}</div>
        </div>
        <div style={{ display:'flex', alignItems:'baseline', gap:'0.5rem', marginTop:'auto' }}>
          <span style={{ fontWeight:800, fontSize:'1.1rem', color:'#22c55e' }}>₹{item.price}</span>
          {item.mrp && <span style={{ fontSize:'0.75rem', color:'#64748b', textDecoration:'line-through' }}>₹{item.mrp}</span>}
        </div>
        <div style={{ display:'flex', gap:'0.5rem', alignItems:'center' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.25rem', background:'rgba(255,255,255,0.05)', borderRadius:8, padding:'0.25rem 0.5rem' }}>
            <button onClick={() => setQty(q => Math.max(1,q-1))} style={{ background:'none', border:'none', color:'#94a3b8', cursor:'pointer', fontSize:'1rem', lineHeight:1 }}>−</button>
            <span style={{ fontSize:'0.8rem', fontWeight:600, minWidth:20, textAlign:'center' }}>{qty}</span>
            <button onClick={() => setQty(q => q+1)} style={{ background:'none', border:'none', color:'#94a3b8', cursor:'pointer', fontSize:'1rem', lineHeight:1 }}>+</button>
          </div>
          <button onClick={() => onView(item.id)} className="btn btn-secondary btn-sm" style={{ padding: '0 0.5rem', border: '1px solid rgba(255,255,255,0.1)' }}>
            <Info size={16} />
          </button>
          <button onClick={() => addItem(item, qty)} className="btn btn-primary btn-sm" style={{ flex:1, justifyContent:'center' }}>
            <ShoppingCart size={13}/> Add
          </button>
        </div>
      </div>
    </motion.div>
  )
}

function ProductDetailsModal({ itemId, onClose }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productsAPI.getById(itemId).then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [itemId])

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} 
        style={{ width: '100%', maxWidth: 600, background: '#0a0e1a', borderRadius: 20, border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden', maxHeight: '90vh', overflowY: 'auto' }}>
        
        {loading || !data ? (
          <div style={{ padding: '4rem', display: 'flex', justifyContent: 'center' }}><span className="spinner" /></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ position: 'relative', height: 180, background: 'linear-gradient(135deg,rgba(255,255,255,0.05),rgba(255,255,255,0.01))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' }}>
               🛒
               <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(0,0,0,0.5)', border: 'none', color: '#fff', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={18} /></button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#f8fafc' }}>{data.name}</h2>
                  {data.brand && <div style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.2rem' }}>{data.brand} &bull; {data.unit}</div>}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#22c55e', lineHeight: 1 }}>₹{data.price}</div>
                  {data.mrp && <div style={{ fontSize: '0.9rem', color: '#64748b', textDecoration: 'line-through', marginTop: '0.2rem' }}>₹{data.mrp}</div>}
                  {data.mrp && data.mrp > data.price && (
                    <div style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 600, marginTop: '0.2rem' }}>
                      Save ₹{(data.mrp - data.price).toFixed(2)}
                    </div>
                  )}
                </div>
              </div>

              {/* Price Comparisons */}
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#f8fafc', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <TrendingUp size={18} color="#3b82f6" /> Price Comparison
              </h3>
              
              {data.price_comparisons?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {data.price_comparisons.map((c, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.03)', padding: '0.85rem', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div>
                        <div style={{ fontWeight: 600, color: '#e2e8f0' }}>{c.store}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Delivery: {c.delivery_hours}h</div>
                      </div>
                      <div style={{ textAlign: 'right', fontWeight: 700, fontSize: '1.1rem', color: c.price > data.price ? '#f8fafc' : '#22c55e' }}>
                        ₹{c.price}
                      </div>
                    </div>
                  ))}
                  <div style={{ marginTop: '0.5rem', padding: '0.8rem', background: 'rgba(34,197,94,0.1)', borderRadius: 12, border: '1px solid rgba(34,197,94,0.2)', fontSize: '0.85rem', color: '#22c55e', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Star size={16} fill="#22c55e" /> SmartGrocery AI offers the best price!
                  </div>
                </div>
              ) : (
                <div style={{ color: '#64748b', fontSize: '0.9rem' }}>No comparison data available for this product.</div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default function GroceryShop() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState({
    search: searchParams.get('q') || '',
    category_id: null,
    sort_by: 'name',
    page: 1,
  })

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = { ...filters, limit: 30 }
      if (!params.category_id) delete params.category_id
      const res = await productsAPI.getAll(params)
      setProducts(res.data)
    } catch { } finally { setLoading(false) }
  }, [filters])

  useEffect(() => {
    productsAPI.getCategories().then(r => setCategories(r.data)).catch(() => {})
  }, [])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }))

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Grocery Shop 🛍️</h1>
        <p className="page-subtitle">Browse {products.length}+ fresh products across {categories.length} categories</p>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:'0.75rem', marginBottom:'1.5rem', flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:220, position:'relative' }}>
          <Search size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#64748b' }} />
          <input className="input" placeholder="Search products..." value={filters.search}
            onChange={e => setFilter('search', e.target.value)}
            style={{ paddingLeft:'2.25rem', height:40 }} />
        </div>
        <select className="input" value={filters.sort_by} onChange={e => setFilter('sort_by', e.target.value)}
          style={{ height:40, width:'auto', cursor:'pointer' }}>
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* Category Pills */}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.5rem', flexWrap:'wrap' }}>
        <button onClick={() => setFilter('category_id', null)}
          className={`btn btn-sm ${!filters.category_id ? 'btn-primary' : 'btn-secondary'}`}>All</button>
        {categories.map(c => (
          <button key={c.id} onClick={() => setFilter('category_id', c.id)}
            className={`btn btn-sm ${filters.category_id === c.id ? 'btn-primary' : 'btn-secondary'}`}>
            {c.icon} {c.name}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="grid-auto">
          {[...Array(12)].map((_,i) => <div key={i} className="skeleton" style={{ height:280, borderRadius:16 }} />)}
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🔍</div><h3>No products found</h3><p>Try a different search or category</p></div>
      ) : (
        <div className="grid-auto stagger">
          {products.map(p => <ProductCard key={p.id} item={p} onView={setSelectedProduct} />)}
        </div>
      )}
      
      {selectedProduct && <ProductDetailsModal itemId={selectedProduct} onClose={() => setSelectedProduct(null)} />}
    </div>
  )
}
