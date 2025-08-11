import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios'
import type {
  ApiResponse,
  Presentation,
  Template,
  TemplateCategory,
  CreatePresentationForm,
  GenerationJob,
  UploadedFile,
  ChatMessage,
  PaginatedResponse,
  SearchFilters,
  User,
  BusinessMetrics,
  OperationalMetrics,
  SystemHealthMetrics,
  Recommendation
} from '../types'

// API Configuration
const API_BASE_URL = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:8000/api'


// Create axios instance with default config
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
})

// Logging utility
const logRequest = (method: string, endpoint: string, data?: any) => {
  console.log(`[API] ${method.toUpperCase()} ${endpoint}`, data ? { data } : '')
}

const logResponse = (method: string, endpoint: string, response: any) => {
  console.log(`[API] Response ${method.toUpperCase()} ${endpoint}:`, response)
}

const logError = (method: string, endpoint: string, error: any) => {
  console.error(`[API] Error ${method.toUpperCase()} ${endpoint}:`, error)
}

// Request interceptor for auth tokens
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    return response
  },
  (error: AxiosError<ApiResponse>) => {
    const message = error.response?.data?.error || error.message || 'An unexpected error occurred'
    
    // Log error for debugging
    console.error('API Error:', {
      status: error.response?.status,
      message,
      url: error.config?.url,
      method: error.config?.method?.toUpperCase()
    })
    
    // Handle specific error status codes with console logging instead of toast
    switch (error.response?.status) {
      case 401:
        console.warn('Authentication required. Please log in.')
        break
      case 403:
        console.warn('Permission denied for this action.')
        break
      case 404:
        console.warn('The requested resource was not found.')
        break
      case 429:
        console.warn('Too many requests. Please try again later.')
        break
      case 500:
        console.error('Server error. Please try again later.')
        break
      default:
        if (error.response && error.response.status >= 400) {
          console.error('API Error:', message)
        }
    }
    
    return Promise.reject(error)
  }
)

// Mock API utility (kept for potential future use)
// const createMockResponse = <T>(data: T, delay: number = 500): Promise<T> => {
//   return new Promise(resolve => {
//     setTimeout(() => resolve(data), delay)
//   })
// }

// API Service Class
class ApiService {
  // Generic methods for API calls
  private async get<T>(endpoint: string, params?: any): Promise<T> {
    logRequest('GET', endpoint, params)
    
    try {
      const response = await api.get<ApiResponse<T>>(endpoint, { params })
      logResponse('GET', endpoint, response.data)
      return response.data.data!
    } catch (error) {
      logError('GET', endpoint, error)
      throw error
    }
  }

  private async post<T>(endpoint: string, data?: any): Promise<T> {
    logRequest('POST', endpoint, data)
    
    try {
      const response = await api.post<ApiResponse<T>>(endpoint, data)
      logResponse('POST', endpoint, response.data)
      return response.data.data!
    } catch (error) {
      logError('POST', endpoint, error)
      throw error
    }
  }

  private async put<T>(endpoint: string, data?: any): Promise<T> {
    logRequest('PUT', endpoint, data)
    
    try {
      const response = await api.put<ApiResponse<T>>(endpoint, data)
      logResponse('PUT', endpoint, response.data)
      return response.data.data!
    } catch (error) {
      logError('PUT', endpoint, error)
      throw error
    }
  }

  private async delete<T>(endpoint: string): Promise<T> {
    logRequest('DELETE', endpoint)
    
    try {
      const response = await api.delete<ApiResponse<T>>(endpoint)
      logResponse('DELETE', endpoint, response.data)
      return response.data.data!
    } catch (error) {
      logError('DELETE', endpoint, error)
      throw error
    }
  }


  // Authentication
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    return this.post('/auth/login', { email, password })
  }

  async register(name: string, email: string, password: string): Promise<{ user: User; token: string }> {
    return this.post('/auth/register', { name, email, password })
  }

  async logout(): Promise<void> {
    try {
      await this.post('/auth/logout')
    } finally {
      localStorage.removeItem('auth_token')
    }
  }

  async getProfile(): Promise<User> {
    return this.get('/auth/profile')
  }

  // Presentations
  async getPresentations(filters?: SearchFilters): Promise<PaginatedResponse<Presentation>> {
    return this.get('/presentations', filters)
  }

  async getPresentation(id: string): Promise<Presentation> {
    return this.get(`/presentations/${id}`)
  }

  async createPresentation(data: CreatePresentationForm): Promise<Presentation> {
    return this.post('/presentations', data)
  }

  async updatePresentation(id: string, data: Partial<Presentation>): Promise<Presentation> {
    return this.put(`/presentations/${id}`, data)
  }

  async deletePresentation(id: string): Promise<void> {
    return this.delete(`/presentations/${id}`)
  }

  async duplicatePresentation(id: string): Promise<Presentation> {
    return this.post(`/presentations/${id}/duplicate`)
  }

  // Templates
  async getTemplates(category?: string): Promise<Template[]> {
    return this.get('/templates', { category })
  }

  async getTemplate(id: string): Promise<Template> {
    return this.get(`/templates/${id}`)
  }

  async getTemplateCategories(): Promise<TemplateCategory[]> {
    return this.get('/templates/categories')
  }

  // File Upload
  async uploadFile(file: File, onProgress?: (progress: number) => void): Promise<UploadedFile> {
    const formData = new FormData()
    formData.append('file', file)

    const response = await api.post<ApiResponse<UploadedFile>>('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(progress)
        }
      },
    })

    return response.data.data!
  }

  async getFileProcessingStatus(fileId: string): Promise<UploadedFile> {
    return this.get(`/files/${fileId}/status`)
  }

  // Generation
  async generatePresentation(presentationId: string): Promise<GenerationJob> {
    return this.post(`/presentations/${presentationId}/generate`)
  }

  async getGenerationStatus(jobId: string): Promise<GenerationJob> {
    return this.get(`/generation/${jobId}`)
  }

  async cancelGeneration(jobId: string): Promise<void> {
    return this.post(`/generation/${jobId}/cancel`)
  }

  // AI Chat
  async sendChatMessage(presentationId: string, message: string): Promise<ChatMessage> {
    return this.post(`/presentations/${presentationId}/chat`, { message })
  }

  async getChatHistory(presentationId: string): Promise<ChatMessage[]> {
    return this.get(`/presentations/${presentationId}/chat/history`)
  }

  // Download
  async downloadPresentation(id: string): Promise<Blob> {
    const response = await api.get(`/presentations/${id}/download`, {
      responseType: 'blob',
    })
    return response.data
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    try {
      return await this.get('/health')
    } catch (error) {
      throw new Error('API health check failed')
    }
  }


  // Check if backend is available
  async checkBackendAvailability(): Promise<boolean> {
    try {
      await this.healthCheck()
      return true
    } catch (error) {
      console.warn('Backend not available:', error)
      return false
    }
  }

  // Utility method to get download URL
  getDownloadUrl(presentationId: string): string {
    return `${API_BASE_URL}/presentations/${presentationId}/download`
  }

  // Utility method to get file URL
  getFileUrl(fileId: string): string {
    return `${API_BASE_URL}/files/${fileId}`
  }

  // Analytics API methods
  async getBusinessMetrics(timeframe: '7d' | '30d' | '90d' = '30d'): Promise<BusinessMetrics> {
    try {
      const response = await api.get<BusinessMetrics>(`/v1/analytics/business-metrics?timeframe=${timeframe}`)
      return response.data
    } catch (error) {
      // Fallback data when backend is unavailable
      return {
        productivity: {
          timeSaved: 45,
          presentationsGenerated: 23,
          averageGenerationTime: 2.3,
          userAdoptionRate: 78,
          costSavings: 2250
        },
        quality: {
          aiConfidenceScores: [0.92, 0.88, 0.95, 0.91, 0.89],
          userSatisfactionRating: 4.6,
          templateUtilizationRate: 78,
          errorRate: 2.1,
          regenerationRate: 3.5
        },
        efficiency: {
          resourceUtilization: 72,
          costPerPresentation: 98,
          throughputTrends: [
            { date: '2025-01-01', count: 5 },
            { date: '2025-01-02', count: 8 },
            { date: '2025-01-03', count: 12 },
            { date: '2025-01-04', count: 6 },
            { date: '2025-01-05', count: 9 },
            { date: '2025-01-06', count: 15 },
            { date: '2025-01-07', count: 11 }
          ],
          bottleneckIdentification: ['AI API latency', 'Template processing'],
          peakUsageHours: [9, 10, 11, 14, 15, 16]
        }
      }
    }
  }

  async getOperationalMetrics(): Promise<OperationalMetrics> {
    try {
      const response = await api.get<OperationalMetrics>('/v1/analytics/operational-metrics')
      return response.data
    } catch (error) {
      // Fallback data when backend is unavailable
      return {
        systemPerformance: {
          apiResponseTimes: [120, 89, 156, 98, 134],
          aiServiceLatency: [1200, 890, 1560, 980, 1340],
          throughputPerHour: 12,
          resourceConsumption: {
            cpu: 45,
            memory: 62,
            storage: 34
          }
        },
        userJourney: {
          conversionRates: {
            visitToStart: 68,
            startToComplete: 85,
            completeToDownload: 91
          },
          dropoffPoints: [
            { step: 'data upload', rate: 12 },
            { step: 'template selection', rate: 8 },
            { step: 'AI enhancement', rate: 5 }
          ],
          featureUtilization: [
            { feature: 'AI Enhancement', usage: 78 },
            { feature: 'Custom Templates', usage: 45 },
            { feature: 'Batch Processing', usage: 23 }
          ],
          averageSessionDuration: 18.5
        },
        businessImpact: {
          departmentalUsage: [
            { department: 'Sales', usage: 35, growth: 12 },
            { department: 'Marketing', usage: 28, growth: 8 },
            { department: 'Operations', usage: 22, growth: 15 },
            { department: 'Executive', usage: 15, growth: 5 }
          ],
          templatePopularity: [
            { templateId: 'sales-quarterly', usage: 45, rating: 4.7 },
            { templateId: 'product-launch', usage: 32, rating: 4.5 },
            { templateId: 'financial-report', usage: 28, rating: 4.8 }
          ],
          contentSourceEffectiveness: [
            { source: 'CSV Upload', successRate: 94 },
            { source: 'Excel Import', successRate: 91 },
            { source: 'Direct Text', successRate: 97 },
            { source: 'URL Scraping', successRate: 76 }
          ],
          seasonalTrends: [
            { period: 'Q1', activity: 85 },
            { period: 'Q2', activity: 92 },
            { period: 'Q3', activity: 78 },
            { period: 'Q4', activity: 95 }
          ]
        }
      }
    }
  }

  async getSystemHealth(): Promise<SystemHealthMetrics> {
    try {
      const response = await api.get<SystemHealthMetrics>('/v1/analytics/system-health')
      return response.data
    } catch (error) {
      // Fallback data when backend is unavailable
      const randomInRange = (min: number, max: number) => min + Math.random() * (max - min)
      
      return {
        processingQueueDepth: Math.floor(Math.random() * 3),
        resourceUtilization: {
          cpu: randomInRange(40, 70),
          memory: randomInRange(50, 80),
          storage: randomInRange(25, 50),
          network: randomInRange(20, 40)
        },
        userActivity: {
          activeUsers: 8 + Math.floor(Math.random() * 12),
          concurrentSessions: 5 + Math.floor(Math.random() * 8),
          peakHourActivity: 20 + Math.floor(Math.random() * 15)
        },
        performanceIndicators: {
          avgResponseTime: randomInRange(700, 1200),
          systemUptime: randomInRange(99.5, 99.9),
          errorRate: randomInRange(0, 3),
          throughput: randomInRange(40, 60)
        }
      }
    }
  }

  async getRecommendations(): Promise<Recommendation[]> {
    try {
      const response = await api.get<Recommendation[]>('/v1/analytics/recommendations')
      return response.data
    } catch (error) {
      // Fallback recommendations when backend is unavailable
      return [
        {
          priority: 'medium',
          category: 'performance',
          title: 'Resource Optimization Opportunity',
          description: 'CPU utilization could be optimized during peak hours',
          action: 'Consider implementing load balancing or caching strategies'
        },
        {
          priority: 'low',
          category: 'ux',
          title: 'Template Usage Patterns',
          description: 'Some templates are underutilized',
          action: 'Review and promote less popular but high-quality templates'
        }
      ]
    }
  }

  async getUsageTrends(days: number = 30): Promise<{ trends: Array<{ date: string; count: number }>; totalPeriod: number }> {
    try {
      const response = await api.get(`/v1/analytics/usage-trends?days=${days}`)
      return response.data
    } catch (error) {
      // Fallback trend data when backend is unavailable
      const trends = []
      const now = new Date()
      let total = 0
      
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
        const count = Math.floor(Math.random() * 10) + 1
        total += count
        
        trends.push({
          date: date.toISOString().split('T')[0],
          count
        })
      }
      
      return { trends, totalPeriod: total }
    }
  }

  // Cancel any pending requests
  cancelRequests(): void {
    // Implementation would depend on how you want to handle request cancellation
    // This is a placeholder for the interface
  }
}

// Export singleton instance
export const apiService = new ApiService()

// Export axios instance for direct use if needed
export { api }

// Error handling utilities
export const handleApiError = (error: AxiosError<ApiResponse>) => {
  const message = error.response?.data?.error || error.message || 'An unexpected error occurred'
  
  console.error(`[API] Error:`, {
    message,
    status: error.response?.status,
    url: error.config?.url,
    method: error.config?.method?.toUpperCase()
  })
  
  return message
}

export const isApiError = (error: any): error is AxiosError<ApiResponse> => {
  return error?.isAxiosError === true
}

// Upload progress utility
export const createUploadProgressHandler = (onProgress: (progress: number) => void) => {
  return (progressEvent: any) => {
    if (progressEvent.total) {
      const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
      onProgress(progress)
    }
  }
}

// Utility to check and log API connection status
export const checkApiConnection = async (): Promise<{ connected: boolean }> => {
  try {
    await apiService.healthCheck()
    console.log('[API] Backend connection successful')
    return { connected: true }
  } catch (error) {
    console.warn('[API] Backend connection failed')
    return { connected: false }
  }
}

export default apiService