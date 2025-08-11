// API Response Types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

// User and Authentication
export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  createdAt: string
  updatedAt: string
}

// Analytics Types
export interface BusinessMetrics {
  productivity: {
    timeSaved: number
    presentationsGenerated: number
    averageGenerationTime: number
    userAdoptionRate: number
    costSavings: number
  }
  quality: {
    aiConfidenceScores: number[]
    userSatisfactionRating: number
    templateUtilizationRate: number
    errorRate: number
    regenerationRate: number
  }
  efficiency: {
    resourceUtilization: number
    costPerPresentation: number
    throughputTrends: Array<{ date: string; count: number }>
    bottleneckIdentification: string[]
    peakUsageHours: number[]
  }
}

export interface OperationalMetrics {
  systemPerformance: {
    apiResponseTimes: number[]
    aiServiceLatency: number[]
    throughputPerHour: number
    resourceConsumption: {
      cpu: number
      memory: number
      storage: number
    }
  }
  userJourney: {
    conversionRates: {
      visitToStart: number
      startToComplete: number
      completeToDownload: number
    }
    dropoffPoints: Array<{ step: string; rate: number }>
    featureUtilization: Array<{ feature: string; usage: number }>
    averageSessionDuration: number
  }
  businessImpact: {
    departmentalUsage: Array<{ department: string; usage: number; growth: number }>
    templatePopularity: Array<{ templateId: string; usage: number; rating: number }>
    contentSourceEffectiveness: Array<{ source: string; successRate: number }>
    seasonalTrends: Array<{ period: string; activity: number }>
  }
}

export interface SystemHealthMetrics {
  processingQueueDepth: number
  resourceUtilization: {
    cpu: number
    memory: number
    storage: number
    network: number
  }
  userActivity: {
    activeUsers: number
    concurrentSessions: number
    peakHourActivity: number
  }
  performanceIndicators: {
    avgResponseTime: number
    systemUptime: number
    errorRate: number
    throughput: number
  }
}

export interface Recommendation {
  priority: 'low' | 'medium' | 'high'
  category: string
  title: string
  description: string
  action: string
}

// Presentation Types
export interface Presentation {
  id: string
  title: string
  description?: string
  templateId?: string
  status: 'draft' | 'processing' | 'completed' | 'error'
  progress?: number
  slideCount?: number
  thumbnailUrl?: string
  downloadUrl?: string
  userId: string
  createdAt: string
  updatedAt: string
  metadata?: {
    sourceType?: 'upload' | 'text' | 'url' | 'chat'
    sourceData?: any
    generationSettings?: GenerationSettings
  }
}

// Generation Settings
export interface GenerationSettings {
  mode: 'basic' | 'advanced' | 'expert'
  slideCount?: number
  includeImages: boolean
  includeCharts: boolean
  tone: 'professional' | 'casual' | 'academic' | 'creative'
  language: string
  customInstructions?: string
}

// Template Types
export interface Template {
  id: string
  name: string
  description: string
  category: string
  thumbnailUrl: string
  previewUrl?: string
  tags: string[]
  isPremium: boolean
  popularity: number
  createdAt: string
}

export interface TemplateCategory {
  id: string
  name: string
  description: string
  icon: string
  templateCount: number
}

// File Upload Types
export interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  url?: string
  status: 'uploading' | 'processing' | 'completed' | 'error'
  progress?: number
  error?: string
  extractedText?: string
  metadata?: {
    pageCount?: number
    wordCount?: number
    language?: string
  }
}

// AI Chat Types
export interface ChatMessage {
  id: string
  type: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  metadata?: {
    suggestions?: string[]
    actions?: ChatAction[]
  }
}

export interface ChatAction {
  id: string
  type: 'create_presentation' | 'modify_template' | 'add_content'
  label: string
  data: any
}

// Generation Process Types
export interface GenerationJob {
  id: string
  presentationId: string
  status: 'queued' | 'processing' | 'completed' | 'failed'
  progress: number
  currentStep: string
  steps: GenerationStep[]
  createdAt: string
  completedAt?: string
  error?: string
}

export interface GenerationStep {
  id: string
  name: string
  description: string
  status: 'pending' | 'processing' | 'completed' | 'error'
  progress: number
  startedAt?: string
  completedAt?: string
  error?: string
}

// Form Types
export interface CreatePresentationForm {
  title: string
  description?: string
  templateId?: string
  sourceType: 'upload' | 'text' | 'url' | 'chat'
  sourceData: {
    files?: File[]
    text?: string
    url?: string
  }
  settings: GenerationSettings
}

// UI State Types
export interface UIState {
  sidebarOpen: boolean
  currentStep: number
  isLoading: boolean
  error?: string
}

// Progressive Disclosure Mode
export type UIMode = 'basic' | 'advanced' | 'expert'

// File validation
export interface FileValidation {
  maxSize: number
  allowedTypes: string[]
  maxFiles: number
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrevious: boolean
  }
}

// Search and Filters
export interface SearchFilters {
  query?: string
  category?: string
  tags?: string[]
  dateRange?: {
    start: Date
    end: Date
  }
  status?: string[]
}

// Notification Types
export interface Notification {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  title: string
  message: string
  timestamp: Date
  read: boolean
  actions?: Array<{
    label: string
    action: () => void
  }>
}