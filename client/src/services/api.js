import axios from 'axios'
import { auth } from './firebase'

const API_URL = '/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor - get fresh token for each request
api.interceptors.request.use(async (config) => {
  try {
    const currentUser = auth.currentUser
    if (currentUser) {
      const token = await currentUser.getIdToken(true) // Force refresh
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch (error) {
    console.error('Token refresh failed:', error)
  }
  return config
}, (error) => {
  return Promise.reject(error)
})

// Response interceptor - handle token expiration
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    
    // Retry once on 401 with fresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      try {
        const currentUser = auth.currentUser
        if (currentUser) {
          const token = await currentUser.getIdToken(true)
          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        console.error('Token refresh retry failed:', refreshError)
        // Redirect to login
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export const assessmentService = {
  submitInitialAssessment: async (data, token) => {
    const response = await api.post('/assessment/initial', data, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return response.data
  },

  submitProgrammingAssessment: async (data, token) => {
    const response = await api.post('/assessment/programming', data, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return response.data
  },

  getAssessment: async (assessmentId, token) => {
    const response = await api.get(`/assessment/${assessmentId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return response.data
  },

  getUserAssessments: async (token) => {
    const response = await api.get('/assessment/user', {
      headers: { Authorization: `Bearer ${token}` }
    })
    return response.data
  },

  getNextProblem: async (token) => {
    const response = await api.get('/assessment/problems/next', {
      headers: { Authorization: `Bearer ${token}` }
    })
    return response.data
  },

  getProblemSet: async (count, token) => {
    const response = await api.get(`/assessment/problems/set?count=${count}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return response.data
  },

  getAttemptedProblems: async (token) => {
    const response = await api.get('/assessment/problems/attempted', {
      headers: { Authorization: `Bearer ${token}` }
    })
    return response.data
  }
}

export const moduleService = {
  getRecommendations: async (token) => {
    const response = await api.get('/modules/recommendations', {
      headers: { Authorization: `Bearer ${token}` }
    })
    return response.data
  },

  generateModule: async (data, token) => {
    const response = await api.post('/modules/generate', data, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return response.data
  },

  getUserModules: async (token) => {
    const response = await api.get('/modules/user', {
      headers: { Authorization: `Bearer ${token}` }
    })
    return response.data
  },

  getModule: async (moduleId, token) => {
    const response = await api.get(`/modules/${moduleId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return response.data
  },

  markComplete: async (moduleId, token) => {
    const response = await api.post(`/modules/${moduleId}/complete`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return response.data
  }
}

export default api
