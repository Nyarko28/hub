import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Remove invalid/expired token but do not hard-redirect here.
      // Let route guards handle navigation to login to avoid loops during login/profile fetch.
      localStorage.removeItem('token')
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  socialLogin: (provider, token) => api.post(`/auth/social/${provider}`, { token }),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  changePassword: (passwords) => api.put('/auth/change-password', passwords),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
  verifyEmail: (token) => api.post('/auth/verify-email', { token }),
  resendVerification: () => api.post('/auth/resend-verification'),
  enable2FA: () => api.post('/auth/2fa/enable'),
  verify2FA: (token) => api.post('/auth/2fa/verify', { token }),
  disable2FA: (password) => api.post('/auth/2fa/disable', { password }),
}

// Users API
export const usersAPI = {
  getUsers: (params) => api.get('/users', { params }),
  getUser: (id) => api.get(`/users/${id}`),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/users/${id}`),
  uploadAvatar: (file) => {
    const formData = new FormData()
    formData.append('avatar', file)
    return api.post('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
}

// Business Ideas API
export const businessIdeasAPI = {
  getIdeas: (params) => api.get('/business-ideas', { params }),
  getIdea: (id) => api.get(`/business-ideas/${id}`),
  createIdea: (ideaData) => api.post('/business-ideas', ideaData),
  updateIdea: (id, ideaData) => api.put(`/business-ideas/${id}`, ideaData),
  deleteIdea: (id) => api.delete(`/business-ideas/${id}`),
  likeIdea: (id) => api.post(`/business-ideas/${id}/like`),
  rateIdea: (id, rating) => api.post(`/business-ideas/${id}/rate`, { rating }),
  investInIdea: (id, investmentData) => api.post(`/business-ideas/${id}/invest`, investmentData),
  applyAsVolunteer: (id, applicationData) => api.post(`/business-ideas/${id}/volunteer`, applicationData),
  getMyIdeas: () => api.get('/business-ideas/my-ideas'),
  getInvestments: () => api.get('/business-ideas/my-investments'),
  getVolunteerApplications: () => api.get('/business-ideas/my-volunteer-applications'),
}

// Payments API
export const paymentsAPI = {
  getWallet: () => api.get('/payments/wallet'),
  getTransactions: (params) => api.get('/payments/transactions', { params }),
  createPaymentIntent: (data) => api.post('/payments/create-intent', data),
  confirmPayment: (paymentIntentId) => api.post('/payments/confirm', { paymentIntentId }),
  withdrawFunds: (data) => api.post('/payments/withdraw', data),
  getPaymentMethods: () => api.get('/payments/methods'),
  addPaymentMethod: (data) => api.post('/payments/methods', data),
  removePaymentMethod: (id) => api.delete(`/payments/methods/${id}`),
  
  // Paystack endpoints
  initializePaystack: (data) => api.post('/payments/paystack/initialize', data),
  verifyPaystack: (data) => api.post('/payments/paystack/verify', data),
  getPaystackBanks: (params) => api.get('/payments/paystack/banks', { params }),
  paystackTransfer: (data) => api.post('/payments/paystack/transfer', data),
}

// Funding Applications API
export const fundingAPI = {
  getApplications: (params) => api.get('/funding/applications', { params }),
  getApplication: (id) => api.get(`/funding/applications/${id}`),
  createApplication: (data) => api.post('/funding/applications', data),
  updateApplication: (id, data) => api.put(`/funding/applications/${id}`, data),
  deleteApplication: (id) => api.delete(`/funding/applications/${id}`),
  getMyApplications: () => api.get('/funding/my-applications'),
}

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (id, status) => api.put(`/admin/users/${id}/status`, { status }),
  getIdeas: (params) => api.get('/admin/ideas', { params }),
  approveIdea: (id) => api.put(`/admin/ideas/${id}/approve`),
  rejectIdea: (id, reason) => api.put(`/admin/ideas/${id}/reject`, { reason }),
  getApplications: (params) => api.get('/admin/applications', { params }),
  approveApplication: (id) => api.put(`/admin/applications/${id}/approve`),
  rejectApplication: (id, reason) => api.put(`/admin/applications/${id}/reject`, { reason }),
  getTransactions: (params) => api.get('/admin/transactions', { params }),
  getReports: (params) => api.get('/admin/reports', { params }),
}

// Notifications API
export const notificationsAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
}

// Forum API
export const forumAPI = {
  getTopics: () => api.get('/forum/topics'),
  createTopic: (data) => api.post('/forum/topics', data),
  getPosts: (topicId) => api.get(`/forum/topics/${topicId}/posts`),
  createPost: (topicId, data) => api.post(`/forum/topics/${topicId}/posts`, data),
  getReplies: (postId) => api.get(`/forum/posts/${postId}/replies`),
  createReply: (postId, data) => api.post(`/forum/posts/${postId}/replies`, data),
}

export default api
