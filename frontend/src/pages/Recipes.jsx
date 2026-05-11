import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ChefHat, Clock, Users, Zap, RefreshCw } from 'lucide-react'
import { recipesAPI } from '../services/api'

const DIFFICULTY_COLOR = { easy:'#22c55e', medium:'#f59e0b', hard:'#ef4444' }

function RecipeCard({ recipe, highlight }) {
  const [expanded, setExpanded] = useState(false)
  const totalTime = (recipe.prep_time_minutes||0) + (recipe.cook_time_minutes||0)

  return (
    <motion.div whileHover={{ y:-3 }} layout
      style={{ background:'#111827', border:`1px solid ${highlight ? 'rgba(249,115,22,0.4)' : 'rgba(255,255,255,0.07)'}`, borderRadius:16, overflow:'hidden', cursor:'pointer' }}
      onClick={() => setExpanded(v => !v)}>
      <div style={{ height:120, background:`linear-gradient(135deg, rgba(34,197,94,0.08), rgba(20,184,166,0.05))`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'3.5rem', position:'relative' }}>
        🍳
        {highlight && (
          <span style={{ position:'absolute', top:10, right:10, padding:'0.25rem 0.6rem', background:'rgba(249,115,22,0.9)', color:'#fff', borderRadius:6, fontSize:'0.65rem', fontWeight:700 }}>
            ⚡ Uses Expiring!
          </span>
        )}
        {recipe.match_score > 3 && !highlight && (
          <span style={{ position:'absolute', top:10, right:10 }} className="badge badge-green" style={{ fontSize:'0.62rem' }}>
            {recipe.available_ingredients || recipe.match_score} items available
          </span>
        )}
      </div>
      <div style={{ padding:'1rem' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.4rem' }}>
          <h3 style={{ fontSize:'0.9rem', fontFamily:"'Inter',sans-serif", fontWeight:700, lineHeight:1.3, flex:1 }}>{recipe.name}</h3>
          <span style={{ fontSize:'0.7rem', fontWeight:600, color:DIFFICULTY_COLOR[recipe.difficulty]||'#94a3b8', marginLeft:'0.5rem', flexShrink:0 }}>
            {recipe.difficulty}
          </span>
        </div>
        {recipe.description && <p style={{ fontSize:'0.72rem', color:'#94a3b8', lineHeight:1.4, marginBottom:'0.6rem' }}>{recipe.description}</p>}
        <div style={{ display:'flex', gap:'0.75rem', fontSize:'0.7rem', color:'#64748b' }}>
          <span><Clock size={11} style={{ display:'inline', marginRight:3 }}/>{totalTime}m</span>
          <span><Users size={11} style={{ display:'inline', marginRight:3 }}/>{recipe.servings} servings</span>
          {recipe.cuisine && <span>🌍 {recipe.cuisine}</span>}
        </div>
        {recipe.tags && recipe.tags.length > 0 && (
          <div style={{ display:'flex', gap:'0.3rem', flexWrap:'wrap', marginTop:'0.5rem' }}>
            {recipe.tags.slice(0,3).map(t => <span key={t} className="tag">{t}</span>)}
          </div>
        )}
      </div>

      {expanded && (
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}
          style={{ padding:'1rem', borderTop:'1px solid rgba(255,255,255,0.06)', background:'rgba(255,255,255,0.02)' }}
          onClick={e => e.stopPropagation()}>
          <div style={{ marginBottom:'0.75rem' }}>
            <div style={{ fontSize:'0.72rem', fontWeight:700, color:'#64748b', marginBottom:'0.4rem' }}>INGREDIENTS</div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:'0.35rem' }}>
              {recipe.ingredients?.map((ing, i) => (
                <span key={i} className="badge badge-gray" style={{ fontSize:'0.68rem' }}>{ing.quantity} {ing.unit} {ing.name}</span>
              ))}
            </div>
          </div>
          {recipe.steps && recipe.steps.length > 0 && (
            <div>
              <div style={{ fontSize:'0.72rem', fontWeight:700, color:'#64748b', marginBottom:'0.4rem' }}>STEPS</div>
              <ol style={{ paddingLeft:'1rem', margin:0 }}>
                {recipe.steps.map((step, i) => (
                  <li key={i} style={{ fontSize:'0.75rem', color:'#94a3b8', lineHeight:1.5, marginBottom:'0.25rem' }}>{step}</li>
                ))}
              </ol>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  )
}

export default function Recipes() {
  const [allRecipes, setAllRecipes] = useState([])
  const [fromInventory, setFromInventory] = useState([])
  const [tab, setTab] = useState('inventory')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([recipesAPI.getAll(), recipesAPI.fromInventory()])
      .then(([all, inv]) => { setAllRecipes(all.data); setFromInventory(inv.data) })
      .catch(() => {}).finally(() => setLoading(false))
  }, [])

  const displayed = tab === 'inventory' ? fromInventory : allRecipes

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div>
            <h1 className="page-title">Smart Recipes 🍽️</h1>
            <p className="page-subtitle">Cook from your inventory — AI prioritizes expiring ingredients</p>
          </div>
        </div>
      </div>

      {/* Tab */}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.5rem' }}>
        <button onClick={() => setTab('inventory')} className={`btn btn-sm ${tab==='inventory'?'btn-primary':'btn-secondary'}`}>
          <Zap size={13}/> From My Inventory {fromInventory.filter(r=>r.uses_expiring).length > 0 && <span className="badge badge-red" style={{ fontSize:'0.6rem', padding:'0.1rem 0.4rem' }}>⚡</span>}
        </button>
        <button onClick={() => setTab('all')} className={`btn btn-sm ${tab==='all'?'btn-primary':'btn-secondary'}`}>
          <ChefHat size={13}/> All Recipes ({allRecipes.length})
        </button>
      </div>

      {tab === 'inventory' && fromInventory.filter(r=>r.uses_expiring).length > 0 && (
        <motion.div initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }}
          style={{ padding:'0.85rem 1.25rem', borderRadius:12, background:'rgba(249,115,22,0.08)', border:'1px solid rgba(249,115,22,0.25)', marginBottom:'1.25rem' }}>
          <span style={{ color:'#fb923c', fontWeight:700, fontSize:'0.85rem' }}>⚡ {fromInventory.filter(r=>r.uses_expiring).length} recipes use your expiring items — cook these first!</span>
        </motion.div>
      )}

      {loading ? (
        <div className="grid-3">{[...Array(6)].map((_,i) => <div key={i} className="skeleton" style={{ height:240, borderRadius:16 }} />)}</div>
      ) : displayed.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🍳</div>
          <h3>{tab === 'inventory' ? 'No matching recipes' : 'No recipes available'}</h3>
          <p>{tab === 'inventory' ? 'Add more items to your inventory for recipe suggestions' : 'Check back later'}</p>
          {tab === 'inventory' && <button className="btn btn-secondary" onClick={() => setTab('all')}>Browse All Recipes</button>}
        </div>
      ) : (
        <div className="grid-3 stagger">
          {displayed.map(r => <RecipeCard key={r.id} recipe={r} highlight={r.uses_expiring} />)}
        </div>
      )}
    </div>
  )
}
