import axios from 'axios'

const api = axios.create({
  baseURL: "",
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sg_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sg_token')
      localStorage.removeItem('sg_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const authAPI = {
  register: (d) => api.post('/api/auth/register', d),
  login: (d) => api.post('/api/auth/login', d),
  adminLogin: (d) => api.post('/api/auth/admin-login', d),
  me: () => api.get('/api/auth/me'),
  forgotPassword: (d) => api.post('/api/auth/forgot-password', d),
  resetPassword: (d) => api.post('/api/auth/reset-password', d),
}

// Products
export const productsAPI = {
  getAll: (p) => api.get('/api/products/', { params: p }),
  getById: (id) => api.get(`/api/products/${id}`),
  getCategories: () => api.get('/api/products/categories'),
  suggestions: (q) => api.get('/api/products/search/suggestions', { params: { q } }),
  create: (d) => api.post('/api/products/', d),
  update: (id, d) => api.put(`/api/products/${id}`, d),
  remove: (id) => api.delete(`/api/products/${id}`),
}

// Inventory
export const inventoryAPI = {
  getAll: () => api.get('/api/inventory/'),
  add: (d) => api.post('/api/inventory/', d),
  update: (id, d) => api.put(`/api/inventory/${id}`, d),
  remove: (id) => api.delete(`/api/inventory/${id}`),
  summary: () => api.get('/api/inventory/summary'),
}

// Orders
export const ordersAPI = {
  checkout: (d) => api.post('/api/orders/checkout', d),
  getAll: () => api.get('/api/orders/'),
  getById: (id) => api.get(`/api/orders/${id}`),
  updateStatus: (id, status) => api.put(`/api/orders/${id}/status`, null, { params: { status } }),
  dashboard: () => api.get('/api/orders/dashboard'),
  getAllAdmin: () => api.get('/api/orders/admin/all'),
}


// AI Engine
export const aiAPI = {
  recommendations: () => api.get('/api/ai/recommendations'),
  predictions: () => api.get('/api/ai/predictions'),
  depletionStatus: () => api.get('/api/ai/depletion-status'),
  insights: () => api.get('/api/ai/behavioral-insights'),
  substitutes: (id) => api.get(`/api/ai/smart-substitutes/${id}`),
  dashboardSummary: () => api.get('/api/ai/dashboard-summary'),
}

// Budget
export const budgetAPI = {
  getAll: () => api.get('/api/budget/'),
  create: (d) => api.post('/api/budget/', d),
  current: () => api.get('/api/budget/current'),
  analytics: () => api.get('/api/budget/analytics'),
  expenses: () => api.get('/api/budget/expenses'),
  detectAnomaly: () => api.post('/api/budget/detect-anomaly'),
}

// Waste
export const wasteAPI = {
  getLogs: () => api.get('/api/waste/'),
  log: (d) => api.post('/api/waste/', d),
  analytics: () => api.get('/api/waste/analytics'),
  expiringAlerts: () => api.get('/api/waste/expiring-alerts'),
  optimizationTips: () => api.get('/api/waste/optimization-tips'),
}

// Recipes
export const recipesAPI = {
  getAll: () => api.get('/api/recipes/'),
  fromInventory: () => api.get('/api/recipes/from-inventory'),
  getById: (id) => api.get(`/api/recipes/${id}`),
}

// Notifications
export const notifAPI = {
  getAll: () => api.get('/api/notifications/'),
  markRead: (id) => api.put(`/api/notifications/${id}/read`),
  markAllRead: () => api.put('/api/notifications/mark-all-read'),
  unreadCount: () => api.get('/api/notifications/unread-count'),
}

// Users
export const usersAPI = {
  getProfile: () => api.get('/api/users/profile'),
  update: (d) => api.put('/api/users/profile', d),
}

// Family
export const familyAPI = {
  create: (d) => api.post('/api/family/create', d),
  join: (code) => api.post(`/api/family/join/${code}`),
  myGroup: () => api.get('/api/family/my-group'),
}

// OCR
export const ocrAPI = {
  scanBill: (form) => api.post('/api/ocr/scan-bill', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  confirmItems: (items) => api.post('/api/ocr/confirm-bill-items', items),
}

export default api
