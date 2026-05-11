import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ShoppingCart, Plus, Minus, Trash2, CreditCard, MapPin } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { ordersAPI } from '../services/api'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

export default function CartDrawer() {
  const { items, removeItem, updateQty, clearCart, total, isOpen, setIsOpen } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [address, setAddress] = useState('Home, Bengaluru, Karnataka 560001')
  const [payment, setPayment] = useState('upi')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState('cart') // cart | checkout

  const tax = total * 0.05
  const delivery = total >= 500 ? 0 : 40
  const final = total + tax + delivery

  const handleCheckout = async () => {
    if (!address) return toast.error('Enter delivery address')
    setLoading(true)
    try {
      const payload = {
        items: items.map(i => ({ item_id: i.id, quantity: i.quantity, unit: i.unit })),
        delivery_address: address,
        payment_method: payment,
      }
      const res = await ordersAPI.checkout(payload)
      toast.success(`🎉 Order #${res.data.order_number} confirmed!`)
      clearCart()
      setIsOpen(false)
      setStep('cart')
      navigate('/orders')
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Checkout failed')
    } finally { setLoading(false) }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            onClick={() => setIsOpen(false)}
            style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', backdropFilter:'blur(4px)', zIndex:200 }}
          />
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type:'spring', damping:28, stiffness:300 }}
            style={{
              position:'fixed', right:0, top:0, bottom:0, width:420,
              background:'#111827', borderLeft:'1px solid rgba(255,255,255,0.08)',
              zIndex:201, display:'flex', flexDirection:'column', overflow:'hidden',
            }}>

            {/* Header */}
            <div style={{ padding:'1.25rem 1.5rem', borderBottom:'1px solid rgba(255,255,255,0.07)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                <ShoppingCart size={20} color="#22c55e" />
                <span style={{ fontWeight:700, fontSize:'1rem' }}>
                  {step === 'cart' ? 'Your Cart' : 'Checkout'}
                </span>
                {items.length > 0 && <span className="badge badge-green">{items.length} items</span>}
              </div>
              <button onClick={() => { setIsOpen(false); setStep('cart') }} className="btn btn-ghost btn-icon"><X size={18}/></button>
            </div>

            {/* Content */}
            <div style={{ flex:1, overflowY:'auto' }}>
              {items.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🛒</div>
                  <h3>Cart is Empty</h3>
                  <p>Add groceries from the shop to get started</p>
                  <button className="btn btn-primary" onClick={() => { setIsOpen(false); navigate('/shop') }}>Browse Shop</button>
                </div>
              ) : step === 'cart' ? (
                <div style={{ padding:'1rem' }}>
                  {items.map(item => (
                    <motion.div key={item.id} layout exit={{ opacity:0, height:0 }}
                      style={{ display:'flex', gap:'0.75rem', padding:'0.85rem', marginBottom:'0.5rem',
                               background:'rgba(255,255,255,0.03)', borderRadius:12, border:'1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ width:52, height:52, borderRadius:8, background:'rgba(255,255,255,0.06)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem', flexShrink:0 }}>
                        🛒
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontWeight:600, fontSize:'0.82rem', marginBottom:'0.25rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.name}</div>
                        <div style={{ fontSize:'0.75rem', color:'#94a3b8' }}>{item.unit} • ₹{item.price}</div>
                        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginTop:'0.5rem' }}>
                          <button onClick={() => updateQty(item.id, item.quantity-1)} className="btn btn-secondary btn-icon" style={{ padding:'0.25rem', width:24, height:24 }}><Minus size={12}/></button>
                          <span style={{ fontSize:'0.85rem', fontWeight:600, minWidth:20, textAlign:'center' }}>{item.quantity}</span>
                          <button onClick={() => updateQty(item.id, item.quantity+1)} className="btn btn-secondary btn-icon" style={{ padding:'0.25rem', width:24, height:24 }}><Plus size={12}/></button>
                        </div>
                      </div>
                      <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:'0.5rem' }}>
                        <span style={{ fontWeight:700, fontSize:'0.85rem', color:'#22c55e' }}>₹{(item.price * item.quantity).toFixed(2)}</span>
                        <button onClick={() => removeItem(item.id)} className="btn btn-ghost btn-icon" style={{ padding:'0.25rem', color:'#ef4444' }}><Trash2 size={14}/></button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div style={{ padding:'1.25rem' }}>
                  <div className="input-group" style={{ marginBottom:'1rem' }}>
                    <label className="input-label"><MapPin size={12} style={{display:'inline', marginRight:4}}/>Delivery Address</label>
                    <textarea className="input" value={address} onChange={e=>setAddress(e.target.value)} rows={3} style={{ resize:'none' }} />
                  </div>
                  <div className="input-group">
                    <label className="input-label"><CreditCard size={12} style={{display:'inline',marginRight:4}}/>Payment Method</label>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.5rem' }}>
                      {['upi','card','wallet','cod'].map(m => (
                        <button key={m} onClick={() => setPayment(m)}
                          className={`btn ${payment===m ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ fontSize:'0.78rem', justifyContent:'center' }}>
                          {m === 'upi' ? '📱 UPI' : m === 'card' ? '💳 Card' : m === 'wallet' ? '👛 Wallet' : '💵 COD'}
                        </button>
                      ))}
                    </div>
                  </div>
                  {/* Order summary */}
                  <div style={{ marginTop:'1.25rem', padding:'1rem', background:'rgba(255,255,255,0.03)', borderRadius:12, border:'1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontWeight:600, marginBottom:'0.75rem' }}>Order Summary</div>
                    {[['Subtotal', `₹${total.toFixed(2)}`], ['Tax (5%)', `₹${tax.toFixed(2)}`], ['Delivery', delivery === 0 ? 'FREE 🎉' : `₹${delivery}`]].map(([k,v]) => (
                      <div key={k} style={{ display:'flex', justifyContent:'space-between', fontSize:'0.82rem', color:'#94a3b8', marginBottom:'0.4rem' }}>
                        <span>{k}</span><span style={{ color: v.includes('FREE') ? '#22c55e' : '#f8fafc' }}>{v}</span>
                      </div>
                    ))}
                    <div className="divider" style={{ margin:'0.75rem 0' }} />
                    <div style={{ display:'flex', justifyContent:'space-between', fontWeight:700, fontSize:'1rem' }}>
                      <span>Total</span><span style={{ color:'#22c55e' }}>₹{final.toFixed(2)}</span>
                    </div>
                    {total < 500 && <div style={{ fontSize:'0.7rem', color:'#f59e0b', marginTop:'0.35rem' }}>Add ₹{(500-total).toFixed(0)} more for free delivery</div>}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div style={{ padding:'1.25rem', borderTop:'1px solid rgba(255,255,255,0.07)' }}>
                {step === 'cart' ? (
                  <div style={{ display:'flex', gap:'0.75rem' }}>
                    <button onClick={clearCart} className="btn btn-secondary" style={{ flex:1 }}>Clear</button>
                    <button onClick={() => setStep('checkout')} className="btn btn-primary" style={{ flex:2 }}>
                      Proceed · ₹{total.toFixed(2)}
                    </button>
                  </div>
                ) : (
                  <div style={{ display:'flex', gap:'0.75rem' }}>
                    <button onClick={() => setStep('cart')} className="btn btn-secondary" style={{ flex:1 }}>← Back</button>
                    <button onClick={handleCheckout} disabled={loading} className="btn btn-primary" style={{ flex:2 }}>
                      {loading ? <span className="spinner" style={{width:18,height:18}} /> : `Place Order · ₹${final.toFixed(2)}`}
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
