import axios from 'axios'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url)
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url)
    return response
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.config?.url, error.response?.data)
    const status = error.response?.status
    const requestUrl = error.config?.url || ''
    const isAuthEndpoint = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register')

    // If token is invalid/expired, Spring may return 401 or 403 depending on filter chain.
    if ((status === 401 || status === 403) && !isAuthEndpoint) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// Auth
export const authApi = {
  register: async (data) => {
    try {
      console.log('authApi.register called with:', data)
      const result = await api.post('/auth/register', data)
      console.log('authApi.register result:', result.data)
      return result
    } catch (error) {
      console.error('authApi.register error:', error)
      throw error
    }
  },
  login: async (data) => {
    try {
      console.log('authApi.login called with:', data)
      const result = await api.post('/auth/login', data)
      console.log('authApi.login result:', result.data)
      return result
    } catch (error) {
      console.error('authApi.login error:', error)
      throw error
    }
  },
}

// Habits
export const habitApi = {
  getAll: () => api.get('/habits'),
  get: (id) => api.get(`/habits/${id}`),
  create: (data) => api.post('/habits', data),
  update: (id, data) => api.put(`/habits/${id}`, data),
  delete: (id) => api.delete(`/habits/${id}`),
  log: (id, data) => api.post(`/habits/${id}/log`, data),
  getLogs: (id, start, end) => api.get(`/habits/${id}/logs`, { params: { start, end } }),
  getToday: () => api.get('/habits/today'),
  setReminder: (id, data) => api.post(`/habits/${id}/reminder`, data),
}

// Categories
export const categoryApi = {
  getAll: () => api.get('/categories'),
  get: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
}

// Templates
export const templateApi = {
  getAll: () => api.get('/templates'),
  get: (id) => api.get(`/templates/${id}`),
  getByCategory: (categoryId) => api.get(`/templates/category/${categoryId}`),
  getPopular: () => api.get('/templates/popular/list'),
  getMostUsed: () => api.get('/templates/most-used/list'),
  create: (data) => api.post('/templates', data),
  update: (id, data) => api.put(`/templates/${id}`, data),
  delete: (id) => api.delete(`/templates/${id}`),
  incrementUsage: (id) => api.post(`/templates/${id}/increment-usage`),
}

// Goals
export const goalApi = {
  get: (id) => api.get(`/goals/${id}`),
  getByHabit: (habitId) => api.get(`/goals/habit/${habitId}`),
  getActive: () => api.get('/goals/active/list'),
  create: (data) => api.post('/goals', data),
  update: (id, data) => api.put(`/goals/${id}`, data),
  updateProgress: (id, data) => api.put(`/goals/${id}/progress`, data),
  delete: (id) => api.delete(`/goals/${id}`),
}

// Analytics
export const analyticsApi = {
  getScore: () => api.get('/analytics/score'),
  getFailureRisks: () => api.get('/analytics/failure-risk'),
  getCluster: () => api.get('/analytics/cluster'),
  getTrends: () => api.get('/analytics/trends'),
  getDayPerformance: () => api.get('/analytics/day-performance'),
  getDashboard: () => api.get('/analytics/dashboard'),
  getWeeklyReports: () => api.get('/analytics/weekly-reports'),
}

// Insights
export const insightApi = {
  getAll: () => api.get('/insights'),
  getUnread: () => api.get('/insights/unread'),
  generate: () => api.post('/insights/generate'),
  markRead: (id) => api.put(`/insights/${id}/read`),
  markAllRead: () => api.put('/insights/read-all'),
}

// Badges
export const badgeApi = {
  getAll: () => api.get('/badges'),
  getByCategory: (category) => api.get(`/badges/category/${category}`),
  getUserBadges: () => api.get('/badges/user/badges'),
  getUserEarned: () => api.get('/badges/user/earned'),
  getEarnedCount: () => api.get('/badges/user/count'),
  create: (data) => api.post('/badges', data),
  update: (id, data) => api.put(`/badges/${id}`, data),
  delete: (id) => api.delete(`/badges/${id}`),
}

// Journal
export const journalApi = {
  getByHabit: (habitId) => api.get(`/journal/habit/${habitId}`),
  getByDate: (habitId, date) => api.get(`/journal/habit/${habitId}/date/${date}`),
  getByDateRange: (habitId, startDate, endDate) => api.get(`/journal/habit/${habitId}/range`, { params: { startDate, endDate } }),
  create: (data) => api.post('/journal', data),
  update: (id, data) => api.put(`/journal/${id}`, data),
  delete: (id) => api.delete(`/journal/${id}`),
}

// Statistics
export const statisticsApi = {
  getByDate: (habitId, date) => api.get(`/statistics/habit/${habitId}/date/${date}`),
  getByDateRange: (habitId, startDate, endDate) => api.get(`/statistics/habit/${habitId}/range`, { params: { startDate, endDate } }),
  getStats: (habitId) => api.get(`/statistics/habit/${habitId}/stats`),
  getHeatmap: (habitId) => api.get(`/statistics/habit/${habitId}/heatmap`),
}

// Profile & Settings
export const profileApi = {
  getProfile: () => api.get('/profile'),
  updateProfile: (data) => api.put('/profile', data),
  changePassword: (data) => api.post('/profile/change-password', data),
  getSettings: () => api.get('/profile/settings'),
  updateSettings: (data) => api.put('/profile/settings', data),
}

export default api
