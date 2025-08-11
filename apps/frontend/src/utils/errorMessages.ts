import type { ErrorType } from '../hooks/useErrorHandler'

// Error message configurations
export interface ErrorMessage {
  title: string
  message: string
  actions: ErrorAction[]
  severity: 'low' | 'medium' | 'high' | 'critical'
  icon?: 'warning' | 'error' | 'network' | 'auth' | 'upload' | 'server'
  autoRetry?: boolean
  dismissible?: boolean
  persistent?: boolean
}

export interface ErrorAction {
  label: string
  action: 'retry' | 'reload' | 'navigate' | 'copy' | 'contact' | 'custom'
  primary?: boolean
  url?: string
  onClick?: () => void
}

// Comprehensive error message configurations
export const ERROR_MESSAGES: Record<ErrorType, ErrorMessage> = {
  network: {
    title: 'Connection Problem',
    message: 'Unable to connect to our servers. Please check your internet connection and try again.',
    severity: 'high',
    icon: 'network',
    autoRetry: true,
    dismissible: false,
    persistent: true,
    actions: [
      {
        label: 'Try Again',
        action: 'retry',
        primary: true
      },
      {
        label: 'Check Connection',
        action: 'navigate',
        url: 'https://www.google.com'
      },
      {
        label: 'Reload Page',
        action: 'reload'
      }
    ]
  },

  authentication: {
    title: 'Sign In Required',
    message: 'Your session has expired or you need to sign in to continue.',
    severity: 'medium',
    icon: 'auth',
    autoRetry: false,
    dismissible: false,
    persistent: true,
    actions: [
      {
        label: 'Sign In',
        action: 'navigate',
        url: '/login',
        primary: true
      },
      {
        label: 'Go to Home',
        action: 'navigate',
        url: '/dashboard'
      }
    ]
  },

  authorization: {
    title: 'Access Denied',
    message: 'You don\'t have permission to access this resource or perform this action.',
    severity: 'medium',
    icon: 'warning',
    autoRetry: false,
    dismissible: true,
    persistent: false,
    actions: [
      {
        label: 'Go Back',
        action: 'navigate',
        url: '/',
        primary: true
      },
      {
        label: 'Contact Support',
        action: 'contact'
      }
    ]
  },

  validation: {
    title: 'Invalid Input',
    message: 'Please check your input and correct any errors before continuing.',
    severity: 'low',
    icon: 'warning',
    autoRetry: false,
    dismissible: true,
    persistent: false,
    actions: [
      {
        label: 'Review Form',
        action: 'custom',
        primary: true
      }
    ]
  },

  server: {
    title: 'Server Error',
    message: 'Our servers are experiencing issues. We\'re working to fix this as quickly as possible.',
    severity: 'high',
    icon: 'server',
    autoRetry: true,
    dismissible: true,
    persistent: false,
    actions: [
      {
        label: 'Try Again',
        action: 'retry',
        primary: true
      },
      {
        label: 'Check Status',
        action: 'navigate',
        url: 'https://status.pptgenerator.com'
      },
      {
        label: 'Contact Support',
        action: 'contact'
      }
    ]
  },

  client: {
    title: 'Request Error',
    message: 'There was a problem with your request. Please try again or contact support if the issue persists.',
    severity: 'medium',
    icon: 'warning',
    autoRetry: true,
    dismissible: true,
    persistent: false,
    actions: [
      {
        label: 'Try Again',
        action: 'retry',
        primary: true
      },
      {
        label: 'Report Issue',
        action: 'contact'
      }
    ]
  },

  timeout: {
    title: 'Request Timed Out',
    message: 'Your request took too long to complete. This might be due to a slow connection or server load.',
    severity: 'medium',
    icon: 'warning',
    autoRetry: true,
    dismissible: true,
    persistent: false,
    actions: [
      {
        label: 'Try Again',
        action: 'retry',
        primary: true
      },
      {
        label: 'Check Connection',
        action: 'navigate',
        url: 'https://fast.com'
      }
    ]
  },

  rate_limit: {
    title: 'Too Many Requests',
    message: 'You\'ve made too many requests in a short time. Please wait a moment before trying again.',
    severity: 'medium',
    icon: 'warning',
    autoRetry: true,
    dismissible: true,
    persistent: false,
    actions: [
      {
        label: 'Wait and Retry',
        action: 'retry',
        primary: true
      },
      {
        label: 'Learn About Limits',
        action: 'navigate',
        url: '/docs/rate-limits'
      }
    ]
  },

  not_found: {
    title: 'Not Found',
    message: 'The page or resource you\'re looking for doesn\'t exist or has been moved.',
    severity: 'low',
    icon: 'warning',
    autoRetry: false,
    dismissible: true,
    persistent: false,
    actions: [
      {
        label: 'Go to Dashboard',
        action: 'navigate',
        url: '/dashboard',
        primary: true
      },
      {
        label: 'Go Back',
        action: 'navigate',
        url: '/'
      }
    ]
  },

  file_upload: {
    title: 'Upload Failed',
    message: 'Unable to upload your file. Please check the file format and size, then try again.',
    severity: 'medium',
    icon: 'upload',
    autoRetry: true,
    dismissible: true,
    persistent: false,
    actions: [
      {
        label: 'Try Again',
        action: 'retry',
        primary: true
      },
      {
        label: 'Check File Requirements',
        action: 'navigate',
        url: '/help/file-formats'
      }
    ]
  },

  generation: {
    title: 'Generation Failed',
    message: 'We couldn\'t generate your presentation. This might be due to issues with your source material or our processing system.',
    severity: 'high',
    icon: 'error',
    autoRetry: true,
    dismissible: true,
    persistent: false,
    actions: [
      {
        label: 'Try Again',
        action: 'retry',
        primary: true
      },
      {
        label: 'Check Input Data',
        action: 'custom'
      },
      {
        label: 'Contact Support',
        action: 'contact'
      }
    ]
  },

  unknown: {
    title: 'Something Went Wrong',
    message: 'An unexpected error occurred. Please try again, and if the problem persists, contact our support team.',
    severity: 'medium',
    icon: 'error',
    autoRetry: true,
    dismissible: true,
    persistent: false,
    actions: [
      {
        label: 'Try Again',
        action: 'retry',
        primary: true
      },
      {
        label: 'Reload Page',
        action: 'reload'
      },
      {
        label: 'Contact Support',
        action: 'contact'
      }
    ]
  }
}

// Status code specific messages
export const STATUS_CODE_MESSAGES: Record<number, Partial<ErrorMessage>> = {
  400: {
    title: 'Bad Request',
    message: 'Your request couldn\'t be processed. Please check your input and try again.',
    severity: 'low'
  },
  401: {
    title: 'Authentication Required',
    message: 'Please sign in to access this feature.',
    severity: 'medium'
  },
  403: {
    title: 'Access Forbidden',
    message: 'You don\'t have permission to access this resource.',
    severity: 'medium'
  },
  404: {
    title: 'Not Found',
    message: 'The requested resource couldn\'t be found.',
    severity: 'low'
  },
  408: {
    title: 'Request Timeout',
    message: 'Your request took too long and timed out. Please try again.',
    severity: 'medium'
  },
  409: {
    title: 'Conflict',
    message: 'There\'s a conflict with the current state. Please refresh and try again.',
    severity: 'medium'
  },
  413: {
    title: 'File Too Large',
    message: 'The file you\'re trying to upload is too large. Please use a smaller file.',
    severity: 'low'
  },
  422: {
    title: 'Validation Error',
    message: 'Your request contains invalid data. Please check the form and try again.',
    severity: 'low'
  },
  429: {
    title: 'Rate Limited',
    message: 'You\'ve made too many requests. Please wait before trying again.',
    severity: 'medium'
  },
  500: {
    title: 'Internal Server Error',
    message: 'Our server encountered an error. We\'re working to fix this.',
    severity: 'high'
  },
  502: {
    title: 'Service Unavailable',
    message: 'Our service is temporarily unavailable. Please try again in a few minutes.',
    severity: 'high'
  },
  503: {
    title: 'Service Unavailable',
    message: 'Our service is temporarily down for maintenance. Please try again later.',
    severity: 'high'
  },
  504: {
    title: 'Gateway Timeout',
    message: 'Our service is taking too long to respond. Please try again.',
    severity: 'high'
  }
}

// Context-specific error messages
export const CONTEXT_SPECIFIC_MESSAGES: Record<string, Partial<Record<ErrorType, Partial<ErrorMessage>>>> = {
  'file-upload': {
    validation: {
      title: 'Invalid File',
      message: 'This file format isn\'t supported. Please upload a PDF, Word document, or PowerPoint file.',
      actions: [
        { label: 'Try Different File', action: 'custom', primary: true },
        { label: 'See Supported Formats', action: 'navigate', url: '/help/file-formats' }
      ]
    },
    network: {
      title: 'Upload Interrupted',
      message: 'Your file upload was interrupted. Please check your connection and try again.',
      actions: [
        { label: 'Resume Upload', action: 'retry', primary: true },
        { label: 'Start Over', action: 'custom' }
      ]
    }
  },

  'presentation-generation': {
    validation: {
      title: 'Invalid Source Data',
      message: 'We couldn\'t process your source material. Please check that it contains readable text and try again.',
      actions: [
        { label: 'Check Source', action: 'custom', primary: true },
        { label: 'Try Different File', action: 'custom' },
        { label: 'Get Help', action: 'contact' }
      ]
    },
    server: {
      title: 'Generation Service Busy',
      message: 'Our presentation generation service is currently busy. Please try again in a few minutes.',
      actions: [
        { label: 'Try Again Later', action: 'retry', primary: true },
        { label: 'Save Draft', action: 'custom' }
      ]
    }
  },

  'template-loading': {
    network: {
      title: 'Templates Unavailable',
      message: 'We can\'t load templates right now. You can still create presentations with default styling.',
      actions: [
        { label: 'Retry Loading', action: 'retry', primary: true },
        { label: 'Continue Without Templates', action: 'custom' }
      ]
    }
  },

  'dashboard': {
    network: {
      title: 'Dashboard Offline',
      message: 'Can\'t load your latest presentations. Working offline with cached data.',
      actions: [
        { label: 'Try to Sync', action: 'retry', primary: true },
        { label: 'Work Offline', action: 'custom' }
      ]
    }
  },

  'chat': {
    network: {
      title: 'Chat Disconnected',
      message: 'Lost connection to the AI assistant. Your messages will be sent when reconnected.',
      actions: [
        { label: 'Reconnect', action: 'retry', primary: true },
        { label: 'Continue Offline', action: 'custom' }
      ]
    },
    rate_limit: {
      title: 'Chat Limit Reached',
      message: 'You\'ve reached your hourly chat limit. Please wait or upgrade for unlimited access.',
      actions: [
        { label: 'Upgrade Plan', action: 'navigate', url: '/pricing', primary: true },
        { label: 'Wait and Retry', action: 'retry' }
      ]
    }
  }
}

// Utility functions
export function getErrorMessage(
  errorType: ErrorType, 
  context?: string, 
  statusCode?: number
): ErrorMessage {
  let baseMessage = ERROR_MESSAGES[errorType]

  // Apply context-specific overrides
  if (context && CONTEXT_SPECIFIC_MESSAGES[context]?.[errorType]) {
    const contextOverride = CONTEXT_SPECIFIC_MESSAGES[context][errorType]!
    baseMessage = {
      ...baseMessage,
      ...contextOverride,
      actions: contextOverride.actions || baseMessage.actions
    }
  }

  // Apply status code specific overrides
  if (statusCode && STATUS_CODE_MESSAGES[statusCode]) {
    const statusOverride = STATUS_CODE_MESSAGES[statusCode]
    baseMessage = {
      ...baseMessage,
      ...statusOverride
    }
  }

  return baseMessage
}

export function formatErrorForUser(
  error: Error | any, 
  errorType: ErrorType, 
  context?: string
): ErrorMessage {
  const baseMessage = getErrorMessage(errorType, context, error?.response?.status)
  
  // If the error has a user-friendly message, use it
  if (error?.response?.data?.userMessage) {
    return {
      ...baseMessage,
      message: error.response.data.userMessage
    }
  }

  return baseMessage
}

export function shouldShowErrorToUser(errorType: ErrorType, context?: string): boolean {
  // Don't show certain technical errors to users
  const hiddenErrors: ErrorType[] = []
  
  // Show all errors by default, but allow context-specific hiding
  if (context === 'background-sync' && errorType === 'network') {
    return false // Don't show network errors for background operations
  }

  return !hiddenErrors.includes(errorType)
}

export function getRetryDelay(errorType: ErrorType, attempt: number): number {
  const baseDelays: Record<ErrorType, number> = {
    network: 2000,
    server: 5000,
    timeout: 3000,
    rate_limit: 10000,
    authentication: 0,
    authorization: 0,
    validation: 0,
    client: 1000,
    not_found: 0,
    file_upload: 2000,
    generation: 5000,
    unknown: 3000
  }

  const baseDelay = baseDelays[errorType] || 3000
  
  // Exponential backoff with jitter
  const exponentialDelay = baseDelay * Math.pow(2, Math.min(attempt - 1, 5))
  const jitter = Math.random() * 0.3 * exponentialDelay
  
  return Math.min(exponentialDelay + jitter, 30000) // Max 30 seconds
}

export function isRetryableError(errorType: ErrorType): boolean {
  const retryableErrors: ErrorType[] = [
    'network',
    'server',
    'timeout',
    'rate_limit',
    'file_upload',
    'generation',
    'unknown'
  ]

  return retryableErrors.includes(errorType)
}

// Error categorization for analytics
export function categorizeErrorForAnalytics(errorType: ErrorType, context?: string) {
  const categories = {
    user_error: ['validation', 'authentication', 'authorization', 'not_found'],
    system_error: ['server', 'timeout', 'unknown'],
    network_error: ['network'],
    rate_limit_error: ['rate_limit'],
    feature_error: ['file_upload', 'generation']
  }

  for (const [category, types] of Object.entries(categories)) {
    if (types.includes(errorType)) {
      return {
        category,
        type: errorType,
        context: context || 'unknown',
        severity: ERROR_MESSAGES[errorType].severity
      }
    }
  }

  return {
    category: 'unknown',
    type: errorType,
    context: context || 'unknown',
    severity: 'medium' as const
  }
}

// Help text for common error scenarios
export const ERROR_HELP_TEXT: Record<string, string> = {
  'slow-connection': 'It looks like your connection is slow. Consider reducing file sizes or switching to a faster network.',
  'offline-mode': 'You\'re currently offline. Some features may not be available, but you can continue working with saved data.',
  'rate-limited': 'You\'re making requests too quickly. Our servers need a moment to catch up.',
  'auth-expired': 'Your session has expired for security reasons. Please sign in again to continue.',
  'file-too-large': 'Large files can cause upload issues. Try compressing your file or splitting it into smaller parts.',
  'unsupported-format': 'We support PDF, Word, PowerPoint, and plain text files. Other formats may not work correctly.',
  'generation-timeout': 'Complex presentations can take time to generate. Try breaking your content into smaller sections.',
  'server-maintenance': 'We\'re performing scheduled maintenance. Service should be restored soon.',
}

export function getHelpText(errorType: ErrorType, context?: string): string | null {
  const key = `${errorType}-${context}` as keyof typeof ERROR_HELP_TEXT
  
  if (ERROR_HELP_TEXT[key]) {
    return ERROR_HELP_TEXT[key]
  }

  // Fallback to general help text
  const generalKeys: Record<ErrorType, keyof typeof ERROR_HELP_TEXT> = {
    network: 'slow-connection',
    authentication: 'auth-expired',
    rate_limit: 'rate-limited',
    file_upload: 'file-too-large',
    generation: 'generation-timeout',
    server: 'server-maintenance',
    validation: 'unsupported-format',
    authorization: 'auth-expired',
    timeout: 'slow-connection',
    not_found: 'unsupported-format',
    client: 'unsupported-format',
    unknown: 'server-maintenance'
  }

  const generalKey = generalKeys[errorType]
  return generalKey ? ERROR_HELP_TEXT[generalKey] : null
}