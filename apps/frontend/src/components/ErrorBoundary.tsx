import React, { Component, ErrorInfo, ReactNode } from 'react'
import {
  ExclamationTriangleIcon,
  ArrowPathIcon,
  HomeIcon,
  ClipboardDocumentIcon,
  BugAntIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
  showErrorDetails?: boolean
  enableLocalStorageReset?: boolean
  customTitle?: string
  customMessage?: string
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
  errorId: string
  isRetrying: boolean
  retryCount: number
  showDetails: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private retryTimeoutId: NodeJS.Timeout | null = null
  private maxRetries = 3

  constructor(props: ErrorBoundaryProps) {
    super(props)
    
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: this.generateErrorId(),
      isRetrying: false,
      retryCount: 0,
      showDetails: false
    }
  }

  private generateErrorId(): string {
    return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
      errorId: `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
    
    this.setState({
      errorInfo
    })

    // Log error to external service (placeholder)
    this.logErrorToService(error, errorInfo)
    
    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    }
  }

  private logErrorToService = (error: Error, errorInfo: ErrorInfo) => {
    // In a real application, you would send this to an error tracking service
    // like Sentry, LogRocket, or your own logging endpoint
    const errorReport = {
      id: this.state.errorId,
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      userId: localStorage.getItem('userId') || 'anonymous'
    }

    console.error('Error Report:', errorReport)
    
    // Example: Send to error tracking service
    // errorTrackingService.captureException(error, {
    //   tags: { errorBoundary: true },
    //   extra: errorReport
    // })
  }

  private handleRetry = () => {
    if (this.state.retryCount >= this.maxRetries) {
      return
    }

    this.setState({ 
      isRetrying: true,
      retryCount: this.state.retryCount + 1
    })

    // Clear any existing timeout
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId)
    }

    // Retry after a short delay
    this.retryTimeoutId = setTimeout(() => {
      this.setState({
        hasError: false,
        error: null,
        errorInfo: null,
        errorId: this.generateErrorId(),
        isRetrying: false,
        showDetails: false
      })
    }, 1000)
  }

  private handleReload = () => {
    window.location.reload()
  }

  private handleGoHome = () => {
    window.location.href = '/dashboard'
  }

  private handleResetLocalStorage = () => {
    if (window.confirm('This will clear all local data and reload the page. Continue?')) {
      // Clear specific app data but preserve auth tokens
      const keysToRemove = [
        'presentations',
        'templates',
        'uploadedFiles',
        'generationJobs',
        'chatHistory'
      ]
      
      keysToRemove.forEach(key => {
        localStorage.removeItem(key)
      })
      
      window.location.reload()
    }
  }

  private handleCopyError = async () => {
    const errorText = this.getErrorText()
    
    try {
      await navigator.clipboard.writeText(errorText)
      // In a real app, you'd show a toast notification here
      console.log('Error details copied to clipboard')
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = errorText
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      console.log('Error details copied to clipboard (fallback)')
    }
  }

  private getErrorText = (): string => {
    const { error, errorInfo, errorId } = this.state
    
    return `
Error ID: ${errorId}
Time: ${new Date().toISOString()}
URL: ${window.location.href}

Error: ${error?.message || 'Unknown error'}

Stack Trace:
${error?.stack || 'No stack trace available'}

Component Stack:
${errorInfo?.componentStack || 'No component stack available'}

User Agent: ${navigator.userAgent}
    `.trim()
  }

  private toggleDetails = () => {
    this.setState({ showDetails: !this.state.showDetails })
  }

  private getErrorSeverity = (): 'low' | 'medium' | 'high' | 'critical' => {
    const { error } = this.state
    
    if (!error) return 'medium'
    
    // Critical errors that require immediate attention
    if (error.message.includes('ChunkLoadError') || 
        error.message.includes('Loading chunk') ||
        error.name === 'ChunkLoadError') {
      return 'critical'
    }
    
    // High severity for runtime errors
    if (error.name === 'TypeError' || 
        error.name === 'ReferenceError' ||
        error.message.includes('Cannot read prop')) {
      return 'high'
    }
    
    // Medium severity for component errors
    if (error.message.includes('Component') || 
        error.message.includes('React')) {
      return 'medium'
    }
    
    return 'low'
  }

  private getErrorIcon = () => {
    const severity = this.getErrorSeverity()
    
    switch (severity) {
      case 'critical':
        return <BugAntIcon className="w-16 h-16 text-red-600" />
      case 'high':
        return <ExclamationTriangleIcon className="w-16 h-16 text-red-500" />
      case 'medium':
        return <ExclamationTriangleIcon className="w-16 h-16 text-yellow-500" />
      default:
        return <InformationCircleIcon className="w-16 h-16 text-blue-500" />
    }
  }

  private renderFallbackUI() {
    const { error, errorId, isRetrying, retryCount, showDetails } = this.state
    const { 
      showErrorDetails = true, 
      enableLocalStorageReset = true,
      customTitle,
      customMessage
    } = this.props
    
    const severity = this.getErrorSeverity()
    const canRetry = retryCount < this.maxRetries
    
    const defaultTitle = severity === 'critical' 
      ? 'Application Error' 
      : 'Something went wrong'
      
    const defaultMessage = severity === 'critical'
      ? 'The application encountered a critical error and needs to be reloaded.'
      : 'Don\'t worry, your data is safe. You can try refreshing the page or going back to the dashboard.'

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          {/* Main Error Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
            <div className="text-center space-y-6">
              {/* Error Icon */}
              <div className="flex justify-center">
                {this.getErrorIcon()}
              </div>

              {/* Error Title and Message */}
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-gray-900">
                  {customTitle || defaultTitle}
                </h1>
                <p className="text-gray-600 max-w-md mx-auto leading-relaxed">
                  {customMessage || defaultMessage}
                </p>
              </div>

              {/* Error ID */}
              <div className="inline-flex items-center space-x-2 bg-gray-100 rounded-lg px-3 py-2">
                <span className="text-xs font-mono text-gray-600">
                  Error ID: {errorId}
                </span>
                <button
                  onClick={this.handleCopyError}
                  className="text-gray-400 hover:text-gray-600 p-1"
                  title="Copy error details"
                >
                  <ClipboardDocumentIcon className="w-4 h-4" />
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center items-center pt-4">
                {canRetry && (
                  <button
                    onClick={this.handleRetry}
                    disabled={isRetrying}
                    className={clsx(
                      'btn-primary inline-flex items-center',
                      isRetrying && 'opacity-50 cursor-not-allowed'
                    )}
                  >
                    <ArrowPathIcon className={clsx(
                      'w-4 h-4 mr-2',
                      isRetrying && 'animate-spin'
                    )} />
                    {isRetrying ? 'Retrying...' : 'Try Again'}
                  </button>
                )}

                <button
                  onClick={this.handleReload}
                  className="btn-secondary inline-flex items-center"
                >
                  <ArrowPathIcon className="w-4 h-4 mr-2" />
                  Reload Page
                </button>

                <button
                  onClick={this.handleGoHome}
                  className="btn-ghost inline-flex items-center"
                >
                  <HomeIcon className="w-4 h-4 mr-2" />
                  Go to Dashboard
                </button>
              </div>

              {/* Advanced Actions */}
              {enableLocalStorageReset && (
                <div className="pt-4 border-t border-gray-200">
                  <button
                    onClick={this.handleResetLocalStorage}
                    className="text-sm text-gray-500 hover:text-gray-700 underline"
                  >
                    Clear local data and reload
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Error Details Card */}
          {showErrorDetails && (
            <div className="mt-6 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <button
                onClick={this.toggleDetails}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <span className="text-sm font-medium text-gray-700">
                  Technical Details
                </span>
                <ExclamationTriangleIcon 
                  className={clsx(
                    'w-5 h-5 text-gray-400 transition-transform',
                    showDetails && 'transform rotate-180'
                  )}
                />
              </button>

              {showDetails && (
                <div className="border-t border-gray-200 p-6 space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-2">
                      Error Message
                    </h3>
                    <p className="text-sm font-mono text-red-600 bg-red-50 p-3 rounded-lg">
                      {error?.message || 'Unknown error occurred'}
                    </p>
                  </div>

                  {error?.stack && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 mb-2">
                        Stack Trace
                      </h3>
                      <pre className="text-xs font-mono text-gray-600 bg-gray-50 p-3 rounded-lg overflow-x-auto whitespace-pre-wrap max-h-64 scrollbar-thin">
                        {error.stack}
                      </pre>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <span className="text-xs text-gray-500">
                      Retry attempts: {retryCount}/{this.maxRetries}
                    </span>
                    <button
                      onClick={this.handleCopyError}
                      className="text-xs text-blue-600 hover:text-blue-700 inline-flex items-center"
                    >
                      <ClipboardDocumentIcon className="w-4 h-4 mr-1" />
                      Copy All Details
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Help Text */}
          <div className="mt-6 text-center text-sm text-gray-500">
            <p>
              If this problem persists, please{' '}
              <a 
                href="mailto:support@pptgenerator.com" 
                className="text-blue-600 hover:text-blue-700 underline"
              >
                contact support
              </a>
              {' '}with the error ID above.
            </p>
          </div>
        </div>
      </div>
    )
  }

  componentWillUnmount() {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId)
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }
      
      return this.renderFallbackUI()
    }

    return this.props.children
  }
}

// Higher-order component for easier usage
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ErrorBoundaryProps, 'children'>
) {
  return function WrappedComponent(props: P) {
    return (
      <ErrorBoundary {...errorBoundaryProps}>
        <Component {...props} />
      </ErrorBoundary>
    )
  }
}

// Hook for manual error reporting
export function useErrorHandler() {
  const reportError = (error: Error, context?: string) => {
    console.error(`Manual error report${context ? ` (${context})` : ''}:`, error)
    
    // In a real app, this would send to your error tracking service
    const errorReport = {
      id: `manual_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      message: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      userId: localStorage.getItem('userId') || 'anonymous'
    }

    console.error('Manual Error Report:', errorReport)
  }

  return { reportError }
}

// Async Error Boundary for handling promise rejections
export function AsyncErrorBoundary({ children }: { children: ReactNode }) {
  React.useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled promise rejection:', event.reason)
      
      // Prevent the default browser error handling
      event.preventDefault()
      
      // You could dispatch this to a global error handler or state management
      // For now, we'll just log it
      const errorReport = {
        type: 'unhandled_promise_rejection',
        reason: event.reason?.message || String(event.reason),
        stack: event.reason?.stack,
        timestamp: new Date().toISOString(),
        url: window.location.href
      }
      
      console.error('Async Error Report:', errorReport)
    }

    window.addEventListener('unhandledrejection', handleUnhandledRejection)
    
    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
    }
  }, [])

  return <>{children}</>
}

export default ErrorBoundary