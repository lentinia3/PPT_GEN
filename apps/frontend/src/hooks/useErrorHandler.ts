import { useCallback, useEffect, useState, useRef } from 'react'
import { AxiosError } from 'axios'
import type { ApiResponse } from '../types'

// Error types for better categorization
export type ErrorType = 
  | 'network'
  | 'authentication'
  | 'authorization'
  | 'validation'
  | 'server'
  | 'client'
  | 'timeout'
  | 'rate_limit'
  | 'not_found'
  | 'file_upload'
  | 'generation'
  | 'unknown'

export interface ErrorInfo {
  id: string
  type: ErrorType
  message: string
  originalError?: Error | AxiosError
  context?: string
  timestamp: Date
  statusCode?: number
  retryable: boolean
  userFriendly: boolean
  suggestedActions: string[]
}

export interface NetworkStatus {
  isOnline: boolean
  isSlowConnection: boolean
  effectiveType?: string
  downlink?: number
  rtt?: number
}

export interface RetryConfig {
  maxRetries: number
  baseDelay: number
  maxDelay: number
  backoffFactor: number
  retryableErrors: ErrorType[]
}

export interface UseErrorHandlerConfig {
  enableNetworkDetection?: boolean
  enableRetry?: boolean
  retryConfig?: Partial<RetryConfig>
  onError?: (error: ErrorInfo) => void
  onRetry?: (error: ErrorInfo, attempt: number) => void
  onNetworkChange?: (status: NetworkStatus) => void
}

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  backoffFactor: 2,
  retryableErrors: ['network', 'server', 'timeout', 'rate_limit']
}

export function useErrorHandler(config: UseErrorHandlerConfig = {}) {
  const {
    enableNetworkDetection = true,
    enableRetry = true,
    retryConfig = {},
    onError,
    onRetry,
    onNetworkChange
  } = config

  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isOnline: navigator.onLine,
    isSlowConnection: false
  })

  const [errors, setErrors] = useState<ErrorInfo[]>([])
  const [retryStates, setRetryStates] = useState<Map<string, number>>(new Map())
  
  const finalRetryConfig = { ...DEFAULT_RETRY_CONFIG, ...retryConfig }
  const retryTimeouts = useRef<Map<string, NodeJS.Timeout>>(new Map())

  // Network detection setup
  useEffect(() => {
    if (!enableNetworkDetection) return

    const updateNetworkStatus = () => {
      const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection

      const status: NetworkStatus = {
        isOnline: navigator.onLine,
        isSlowConnection: false,
        effectiveType: connection?.effectiveType,
        downlink: connection?.downlink,
        rtt: connection?.rtt
      }

      // Detect slow connection
      if (connection) {
        status.isSlowConnection = 
          connection.effectiveType === 'slow-2g' ||
          connection.effectiveType === '2g' ||
          (connection.downlink && connection.downlink < 1) ||
          (connection.rtt && connection.rtt > 2000)
      }

      setNetworkStatus(status)
      onNetworkChange?.(status)
    }

    const handleOnline = () => updateNetworkStatus()
    const handleOffline = () => updateNetworkStatus()
    const handleConnectionChange = () => updateNetworkStatus()

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection
    if (connection) {
      connection.addEventListener('change', handleConnectionChange)
    }

    // Initial status check
    updateNetworkStatus()

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      if (connection) {
        connection.removeEventListener('change', handleConnectionChange)
      }
    }
  }, [enableNetworkDetection, onNetworkChange])

  // Cleanup retry timeouts on unmount
  useEffect(() => {
    return () => {
      retryTimeouts.current.forEach(timeout => clearTimeout(timeout))
      retryTimeouts.current.clear()
    }
  }, [])

  // Error classification helper
  const classifyError = useCallback((error: Error | AxiosError | any): ErrorType => {
    // Network errors
    if (!networkStatus.isOnline) {
      return 'network'
    }

    if (error?.code === 'NETWORK_ERROR' || error?.message?.includes('Network Error')) {
      return 'network'
    }

    if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')) {
      return 'timeout'
    }

    // Axios errors
    if (error?.isAxiosError) {
      const axiosError = error as AxiosError<ApiResponse>
      const status = axiosError.response?.status

      switch (status) {
        case 400:
          return 'validation'
        case 401:
          return 'authentication'
        case 403:
          return 'authorization'
        case 404:
          return 'not_found'
        case 408:
          return 'timeout'
        case 413:
          return 'file_upload'
        case 429:
          return 'rate_limit'
        case 500:
        case 502:
        case 503:
        case 504:
          return 'server'
        default:
          if (status && status >= 400 && status < 500) {
            return 'client'
          }
          return 'server'
      }
    }

    // Custom error types
    if (error?.type === 'generation_error') {
      return 'generation'
    }

    if (error?.type === 'upload_error') {
      return 'file_upload'
    }

    return 'unknown'
  }, [networkStatus.isOnline])

  // Error message generator
  const generateErrorMessage = useCallback((error: Error | AxiosError | any, type: ErrorType): string => {
    // Check if it's an API error with a custom message
    if (error?.response?.data?.error) {
      return error.response.data.error
    }

    if (error?.response?.data?.message) {
      return error.response.data.message
    }

    // Fallback to error message or type-based message
    if (error?.message && error.message !== 'Network Error' && !error.message.includes('timeout')) {
      return error.message
    }

    // Type-based fallback messages
    switch (type) {
      case 'network':
        return 'Unable to connect to the server. Please check your internet connection.'
      case 'authentication':
        return 'Please sign in to continue.'
      case 'authorization':
        return 'You don\'t have permission to perform this action.'
      case 'validation':
        return 'Please check your input and try again.'
      case 'server':
        return 'Server is experiencing issues. Please try again later.'
      case 'timeout':
        return 'Request timed out. Please try again.'
      case 'rate_limit':
        return 'Too many requests. Please wait a moment before trying again.'
      case 'not_found':
        return 'The requested resource was not found.'
      case 'file_upload':
        return 'File upload failed. Please check the file and try again.'
      case 'generation':
        return 'Failed to generate presentation. Please try again.'
      default:
        return 'An unexpected error occurred. Please try again.'
    }
  }, [])

  // Suggested actions generator
  const generateSuggestedActions = useCallback((type: ErrorType, statusCode?: number): string[] => {
    switch (type) {
      case 'network':
        return [
          'Check your internet connection',
          'Try refreshing the page',
          'Switch to a different network if available'
        ]
      case 'authentication':
        return [
          'Sign in to your account',
          'Check if your session has expired',
          'Clear browser cookies and sign in again'
        ]
      case 'authorization':
        return [
          'Contact your administrator for access',
          'Check if you have the required permissions',
          'Try signing out and signing in again'
        ]
      case 'validation':
        return [
          'Check your input for errors',
          'Make sure all required fields are filled',
          'Verify the format of your data'
        ]
      case 'server':
        return [
          'Try again in a few minutes',
          'Contact support if the problem persists',
          'Check our status page for known issues'
        ]
      case 'timeout':
        return [
          'Try again with a stable connection',
          'Break large operations into smaller parts',
          'Contact support if timeouts persist'
        ]
      case 'rate_limit':
        return [
          'Wait a few minutes before trying again',
          'Reduce the frequency of your requests',
          'Consider upgrading your plan for higher limits'
        ]
      case 'not_found':
        return [
          'Check the URL or resource path',
          'Verify the resource still exists',
          'Try navigating back and accessing again'
        ]
      case 'file_upload':
        return [
          'Check if the file format is supported',
          'Try reducing the file size',
          'Make sure your internet connection is stable'
        ]
      case 'generation':
        return [
          'Try generating again with different settings',
          'Check if your input data is valid',
          'Contact support if the issue persists'
        ]
      default:
        return [
          'Try refreshing the page',
          'Check your internet connection',
          'Contact support if the problem continues'
        ]
    }
  }, [])

  // Main error handling function
  const handleError = useCallback((
    error: Error | AxiosError | any, 
    context?: string
  ): ErrorInfo => {
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const type = classifyError(error)
    const message = generateErrorMessage(error, type)
    const suggestedActions = generateSuggestedActions(type, error?.response?.status)
    
    const errorInfo: ErrorInfo = {
      id: errorId,
      type,
      message,
      originalError: error,
      context,
      timestamp: new Date(),
      statusCode: error?.response?.status,
      retryable: finalRetryConfig.retryableErrors.includes(type),
      userFriendly: true,
      suggestedActions
    }

    // Add to errors list
    setErrors(prev => [errorInfo, ...prev.slice(0, 49)]) // Keep only last 50 errors

    // Call custom error handler
    onError?.(errorInfo)

    // Log error for debugging
    console.error(`[ErrorHandler] ${type.toUpperCase()} Error:`, {
      id: errorId,
      message,
      context,
      originalError: error,
      statusCode: error?.response?.status
    })

    return errorInfo
  }, [classifyError, generateErrorMessage, generateSuggestedActions, finalRetryConfig.retryableErrors, onError])

  // Retry logic
  const retryOperation = useCallback(async (
    operation: () => Promise<any>,
    errorInfo: ErrorInfo
  ): Promise<any> => {
    if (!enableRetry || !errorInfo.retryable) {
      throw errorInfo.originalError
    }

    const currentRetries = retryStates.get(errorInfo.id) || 0
    
    if (currentRetries >= finalRetryConfig.maxRetries) {
      throw errorInfo.originalError
    }

    const delay = Math.min(
      finalRetryConfig.baseDelay * Math.pow(finalRetryConfig.backoffFactor, currentRetries),
      finalRetryConfig.maxDelay
    )

    // Update retry count
    const newRetryCount = currentRetries + 1
    setRetryStates(prev => new Map(prev).set(errorInfo.id, newRetryCount))
    
    // Call retry callback
    onRetry?.(errorInfo, newRetryCount)

    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(async () => {
        try {
          const result = await operation()
          // Clear retry state on success
          setRetryStates(prev => {
            const newMap = new Map(prev)
            newMap.delete(errorInfo.id)
            return newMap
          })
          resolve(result)
        } catch (error) {
          // Recursive retry or final failure
          if (newRetryCount < finalRetryConfig.maxRetries) {
            const newErrorInfo = handleError(error, errorInfo.context)
            try {
              const result = await retryOperation(operation, { ...newErrorInfo, id: errorInfo.id })
              resolve(result)
            } catch (finalError) {
              reject(finalError)
            }
          } else {
            reject(error)
          }
        } finally {
          retryTimeouts.current.delete(errorInfo.id)
        }
      }, delay)

      retryTimeouts.current.set(errorInfo.id, timeoutId)
    })
  }, [enableRetry, finalRetryConfig, retryStates, onRetry, handleError])

  // Wrapper for async operations with error handling and retry
  const withErrorHandling = useCallback(async <T>(
    operation: () => Promise<T>,
    context?: string
  ): Promise<T> => {
    try {
      return await operation()
    } catch (error) {
      const errorInfo = handleError(error, context)
      
      if (errorInfo.retryable && enableRetry) {
        return await retryOperation(operation, errorInfo)
      }
      
      throw error
    }
  }, [handleError, retryOperation, enableRetry])

  // Clear errors
  const clearErrors = useCallback(() => {
    setErrors([])
    setRetryStates(new Map())
    // Clear any pending retry timeouts
    retryTimeouts.current.forEach(timeout => clearTimeout(timeout))
    retryTimeouts.current.clear()
  }, [])

  // Clear specific error
  const clearError = useCallback((errorId: string) => {
    setErrors(prev => prev.filter(error => error.id !== errorId))
    setRetryStates(prev => {
      const newMap = new Map(prev)
      newMap.delete(errorId)
      return newMap
    })
    
    // Clear associated retry timeout
    const timeout = retryTimeouts.current.get(errorId)
    if (timeout) {
      clearTimeout(timeout)
      retryTimeouts.current.delete(errorId)
    }
  }, [])

  // Get retry count for an error
  const getRetryCount = useCallback((errorId: string): number => {
    return retryStates.get(errorId) || 0
  }, [retryStates])

  // Check if error is being retried
  const isRetrying = useCallback((errorId: string): boolean => {
    return retryTimeouts.current.has(errorId)
  }, [])

  // Get errors by type
  const getErrorsByType = useCallback((type: ErrorType): ErrorInfo[] => {
    return errors.filter(error => error.type === type)
  }, [errors])

  // Check if there are any errors of specific type
  const hasErrors = useCallback((type?: ErrorType): boolean => {
    if (type) {
      return errors.some(error => error.type === type)
    }
    return errors.length > 0
  }, [errors])

  // Get the most recent error
  const lastError = errors[0] || null

  return {
    // State
    networkStatus,
    errors,
    lastError,
    
    // Error handling
    handleError,
    withErrorHandling,
    
    // Error management
    clearErrors,
    clearError,
    getRetryCount,
    isRetrying,
    
    // Error filtering
    getErrorsByType,
    hasErrors,
    
    // Network utilities
    isOnline: networkStatus.isOnline,
    isSlowConnection: networkStatus.isSlowConnection,
    
    // Retry configuration
    retryConfig: finalRetryConfig
  }
}

// Utility hook for specific error types
export function useNetworkError() {
  const { getErrorsByType, hasErrors, networkStatus } = useErrorHandler()
  
  return {
    networkErrors: getErrorsByType('network'),
    hasNetworkError: hasErrors('network'),
    isOnline: networkStatus.isOnline,
    isSlowConnection: networkStatus.isSlowConnection
  }
}

export function useApiErrorHandler() {
  const errorHandler = useErrorHandler({
    enableNetworkDetection: true,
    enableRetry: true,
    retryConfig: {
      maxRetries: 3,
      retryableErrors: ['network', 'server', 'timeout', 'rate_limit']
    }
  })

  return {
    ...errorHandler,
    // Convenience methods for API errors
    handleApiError: (error: AxiosError<ApiResponse>, context?: string) => 
      errorHandler.handleError(error, context),
    
    withApiErrorHandling: <T>(operation: () => Promise<T>, context?: string) => 
      errorHandler.withErrorHandling(operation, context)
  }
}

export default useErrorHandler