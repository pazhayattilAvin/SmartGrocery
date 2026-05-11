import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import CartDrawer from './components/CartDrawer'

// Pages
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import GroceryShop from './pages/GroceryShop'
import Inventory from './pages/Inventory'
import AISuggestions from './pages/AISuggestions'
import WasteAnalytics from './pages/WasteAnalytics'
import BudgetDashboard from './pages/BudgetDashboard'
import Orders from './pages/Orders'
import Profile from './pages/Profile'
import Recipes from './pages/Recipes'
import AdminDashboard from './pages/AdminDashboard'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import AdminLogin from './pages/AdminLogin'

function ProtectedLayout({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content" style={{ display:'flex', flexDirection:'column' }}>
        <TopBar />
        <div style={{ flex:1, overflow:'auto' }}>
          {children}
        </div>
      </div>
      <CartDrawer />
    </div>
  )
}

function AppRoutes() {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh' }}>
      <div className="spinner" style={{ width:40, height:40 }} />
    </div>
  )
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
      <Route path="/shop"     element={<ProtectedLayout><GroceryShop /></ProtectedLayout>} />
      <Route path="/inventory" element={<ProtectedLayout><Inventory /></ProtectedLayout>} />
      <Route path="/ai"       element={<ProtectedLayout><AISuggestions /></ProtectedLayout>} />
      <Route path="/waste"    element={<ProtectedLayout><WasteAnalytics /></ProtectedLayout>} />
      <Route path="/budget"   element={<ProtectedLayout><BudgetDashboard /></ProtectedLayout>} />
      <Route path="/orders"   element={<ProtectedLayout><Orders /></ProtectedLayout>} />
      <Route path="/recipes"  element={<ProtectedLayout><Recipes /></ProtectedLayout>} />
      <Route path="/profile"  element={<ProtectedLayout><Profile /></ProtectedLayout>} />
      <Route path="/admin"    element={<ProtectedLayout><AdminDashboard /></ProtectedLayout>} />
      <Route path="/admin-login" element={user ? <Navigate to="/admin" /> : <AdminLogin />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              style: { background:'#1a2235', color:'#f8fafc', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'12px', fontSize:'0.875rem' },
              success: { iconTheme: { primary:'#22c55e', secondary:'#f8fafc' } },
              error:   { iconTheme: { primary:'#ef4444', secondary:'#f8fafc' } },
            }}
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
