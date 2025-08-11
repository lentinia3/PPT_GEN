import React from 'react'
import { clsx } from 'clsx'
import {
  ArrowPathIcon,
  DocumentIcon,
  ChartBarIcon,
  PhotoIcon,
  CloudArrowUpIcon,
  Cog6ToothIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

// Base Loading Spinner Component
interface SpinnerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  color?: 'blue' | 'gray' | 'white' | 'green' | 'red'
  className?: string
}

export function LoadingSpinner({ size = 'md', color = 'blue', className }: SpinnerProps) {
  const sizeClasses = {
    xs: 'w-3 h-3 border-[1.5px]',
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-2',
    xl: 'w-12 h-12 border-[3px]'
  }

  const colorClasses = {
    blue: 'border-gray-200 border-t-blue-600',
    gray: 'border-gray-200 border-t-gray-600',
    white: 'border-white/20 border-t-white',
    green: 'border-gray-200 border-t-green-600',
    red: 'border-gray-200 border-t-red-600'
  }

  return (
    <div
      className={clsx(
        'animate-spin rounded-full',
        sizeClasses[size],
        colorClasses[color],
        className
      )}
      role="status"
      aria-label="Loading"
    />
  )
}

// Pulsing Dots Loader
interface PulsingDotsProps {
  size?: 'sm' | 'md' | 'lg'
  color?: 'blue' | 'gray'
  className?: string
}

export function PulsingDots({ size = 'md', color = 'blue', className }: PulsingDotsProps) {
  const sizeClasses = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-3 h-3'
  }

  const colorClasses = {
    blue: 'bg-blue-600',
    gray: 'bg-gray-400'
  }

  return (
    <div className={clsx('flex items-center space-x-1', className)}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={clsx(
            'rounded-full animate-pulse',
            sizeClasses[size],
            colorClasses[color]
          )}
          style={{
            animationDelay: `${i * 0.15}s`,
            animationDuration: '1.5s'
          }}
        />
      ))}
    </div>
  )
}

// Progress Bar Component
interface ProgressBarProps {
  progress: number
  variant?: 'default' | 'success' | 'warning' | 'error'
  size?: 'sm' | 'md' | 'lg'
  showPercentage?: boolean
  label?: string
  className?: string
}

export function ProgressBar({ 
  progress, 
  variant = 'default', 
  size = 'md', 
  showPercentage = false,
  label,
  className 
}: ProgressBarProps) {
  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  }

  const variantClasses = {
    default: 'bg-blue-600',
    success: 'bg-green-600',
    warning: 'bg-yellow-600',
    error: 'bg-red-600'
  }

  const clampedProgress = Math.min(Math.max(progress, 0), 100)

  return (
    <div className={clsx('w-full', className)}>
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-2">
          {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
          {showPercentage && (
            <span className="text-sm text-gray-500">{Math.round(clampedProgress)}%</span>
          )}
        </div>
      )}
      <div className={clsx('w-full bg-gray-200 rounded-full overflow-hidden', sizeClasses[size])}>
        <div
          className={clsx(
            'h-full transition-all duration-300 ease-out rounded-full',
            variantClasses[variant]
          )}
          style={{ width: `${clampedProgress}%` }}
          role="progressbar"
          aria-valuenow={clampedProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label || `Loading progress: ${Math.round(clampedProgress)}%`}
        />
      </div>
    </div>
  )
}

// Circular Progress Component
interface CircularProgressProps {
  progress: number
  size?: number
  strokeWidth?: number
  variant?: 'default' | 'success' | 'warning' | 'error'
  showPercentage?: boolean
  className?: string
}

export function CircularProgress({
  progress,
  size = 64,
  strokeWidth = 4,
  variant = 'default',
  showPercentage = false,
  className
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const clampedProgress = Math.min(Math.max(progress, 0), 100)
  const strokeDasharray = `${(clampedProgress / 100) * circumference} ${circumference}`

  const variantClasses = {
    default: 'text-blue-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    error: 'text-red-600'
  }

  return (
    <div className={clsx('relative inline-flex items-center justify-center', className)}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-gray-200"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={strokeDasharray}
          strokeLinecap="round"
          className={clsx('transition-all duration-300 ease-in-out', variantClasses[variant])}
        />
      </svg>
      {showPercentage && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-semibold text-gray-900">
            {Math.round(clampedProgress)}%
          </span>
        </div>
      )}
    </div>
  )
}

// Skeleton Pulse Effect
interface SkeletonProps {
  className?: string
  children?: React.ReactNode
}

export function Skeleton({ className, children }: SkeletonProps) {
  return (
    <div
      className={clsx(
        'animate-pulse bg-gray-200 rounded',
        className
      )}
      role="status"
      aria-label="Loading content"
    >
      {children}
    </div>
  )
}

// Loading Button Component
interface LoadingButtonProps {
  loading: boolean
  disabled?: boolean
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  onClick?: () => void
}

export function LoadingButton({
  loading,
  disabled,
  children,
  variant = 'primary',
  size = 'md',
  className,
  onClick
}: LoadingButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2'
  
  const variantClasses = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500 disabled:bg-blue-300',
    secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-900 focus:ring-gray-500 disabled:bg-gray-50',
    ghost: 'bg-transparent hover:bg-gray-100 text-gray-600 hover:text-gray-900 focus:ring-gray-500'
  }

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm rounded-md',
    md: 'px-4 py-2 text-sm rounded-lg',
    lg: 'px-6 py-3 text-base rounded-lg'
  }

  const isDisabled = loading || disabled

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onClick}
      className={clsx(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        isDisabled && 'cursor-not-allowed opacity-50',
        className
      )}
    >
      {loading && (
        <LoadingSpinner 
          size="sm" 
          color={variant === 'primary' ? 'white' : 'gray'}
          className="mr-2" 
        />
      )}
      {children}
    </button>
  )
}

// Full Page Loading Overlay
interface LoadingOverlayProps {
  message?: string
  progress?: number
  onCancel?: () => void
  cancelLabel?: string
  variant?: 'spinner' | 'progress' | 'dots'
}

export function LoadingOverlay({ 
  message = 'Loading...', 
  progress,
  onCancel,
  cancelLabel = 'Cancel',
  variant = 'spinner'
}: LoadingOverlayProps) {
  const renderLoader = () => {
    switch (variant) {
      case 'progress':
        return progress !== undefined ? (
          <CircularProgress 
            progress={progress} 
            size={80} 
            strokeWidth={6}
            showPercentage 
          />
        ) : (
          <LoadingSpinner size="xl" />
        )
      case 'dots':
        return <PulsingDots size="lg" />
      default:
        return <LoadingSpinner size="xl" />
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
      
      {/* Content */}
      <div className="relative bg-white rounded-xl shadow-2xl border border-gray-100 p-8 mx-4 max-w-sm w-full">
        <div className="flex flex-col items-center text-center space-y-4">
          {renderLoader()}
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {message}
            </h3>
            {progress !== undefined && variant === 'progress' && (
              <p className="text-sm text-gray-500">
                {Math.round(progress)}% complete
              </p>
            )}
          </div>

          {onCancel && (
            <button
              onClick={onCancel}
              className="btn-secondary text-sm"
            >
              {cancelLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// Generation Process Loading States
interface GenerationLoadingProps {
  currentStep: string
  progress: number
  steps: string[]
  className?: string
}

export function GenerationLoading({ currentStep, progress, steps, className }: GenerationLoadingProps) {
  return (
    <div className={clsx('bg-white rounded-xl border border-gray-200 p-6', className)}>
      <div className="flex items-center space-x-3 mb-4">
        <Cog6ToothIcon className="w-6 h-6 text-blue-600 animate-spin" />
        <h3 className="text-lg font-semibold text-gray-900">
          Generating Presentation
        </h3>
      </div>

      <div className="space-y-4">
        <ProgressBar 
          progress={progress}
          variant="default"
          size="md"
          showPercentage
          label="Overall Progress"
        />

        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">Current Step:</p>
          <p className="text-sm text-gray-600">{currentStep}</p>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">Process Steps:</p>
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
            {steps.map((step, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div className={clsx(
                  'w-2 h-2 rounded-full',
                  step === currentStep 
                    ? 'bg-blue-600 animate-pulse' 
                    : steps.indexOf(currentStep) > index
                    ? 'bg-green-600'
                    : 'bg-gray-300'
                )} />
                <span className={step === currentStep ? 'font-medium text-gray-700' : ''}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// File Upload Loading State
interface FileUploadLoadingProps {
  fileName: string
  progress: number
  status: 'uploading' | 'processing' | 'completed' | 'error'
  onCancel?: () => void
  className?: string
}

export function FileUploadLoading({ 
  fileName, 
  progress, 
  status, 
  onCancel,
  className 
}: FileUploadLoadingProps) {
  const getStatusIcon = () => {
    switch (status) {
      case 'uploading':
        return <CloudArrowUpIcon className="w-5 h-5 text-blue-600" />
      case 'processing':
        return <Cog6ToothIcon className="w-5 h-5 text-yellow-600 animate-spin" />
      case 'completed':
        return <DocumentIcon className="w-5 h-5 text-green-600" />
      case 'error':
        return <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
      default:
        return <DocumentIcon className="w-5 h-5 text-gray-400" />
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'uploading':
        return 'default'
      case 'processing':
        return 'warning'
      case 'completed':
        return 'success'
      case 'error':
        return 'error'
      default:
        return 'default'
    }
  }

  const getStatusText = () => {
    switch (status) {
      case 'uploading':
        return 'Uploading...'
      case 'processing':
        return 'Processing...'
      case 'completed':
        return 'Upload complete'
      case 'error':
        return 'Upload failed'
      default:
        return 'Preparing...'
    }
  }

  return (
    <div className={clsx('bg-white border border-gray-200 rounded-lg p-4', className)}>
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 mt-0.5">
          {getStatusIcon()}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-900 truncate">
              {fileName}
            </p>
            {onCancel && status !== 'completed' && status !== 'error' && (
              <button
                onClick={onCancel}
                className="text-xs text-gray-500 hover:text-gray-700 ml-2"
              >
                Cancel
              </button>
            )}
          </div>
          
          <div className="space-y-2">
            <ProgressBar
              progress={progress}
              variant={getStatusColor() as any}
              size="sm"
              showPercentage={status === 'uploading'}
            />
            <p className="text-xs text-gray-500">
              {getStatusText()}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Chart Loading Placeholder
export function ChartLoading({ className }: { className?: string }) {
  return (
    <div className={clsx('bg-gray-50 rounded-lg p-6 flex items-center justify-center', className)}>
      <div className="text-center space-y-3">
        <ChartBarIcon className="w-12 h-12 text-gray-400 mx-auto animate-pulse" />
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded animate-pulse" />
          <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4 mx-auto" />
        </div>
      </div>
    </div>
  )
}

// Image Loading Placeholder
export function ImageLoading({ className }: { className?: string }) {
  return (
    <div className={clsx('bg-gray-50 rounded-lg flex items-center justify-center', className)}>
      <div className="text-center space-y-2 p-4">
        <PhotoIcon className="w-8 h-8 text-gray-400 mx-auto animate-pulse" />
        <div className="space-y-1">
          <div className="h-3 bg-gray-200 rounded animate-pulse w-16" />
        </div>
      </div>
    </div>
  )
}

// Network Status Indicator
interface NetworkStatusProps {
  isOnline: boolean
  isRetrying?: boolean
  onRetry?: () => void
}

export function NetworkStatus({ isOnline, isRetrying, onRetry }: NetworkStatusProps) {
  if (isOnline) return null

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600" />
          <span className="text-sm font-medium text-yellow-800">
            Connection lost
          </span>
        </div>
        
        {onRetry && (
          <LoadingButton
            loading={isRetrying || false}
            onClick={onRetry}
            variant="ghost"
            size="sm"
            className="text-yellow-700 hover:text-yellow-800"
          >
            <ArrowPathIcon className="w-4 h-4 mr-1" />
            Retry
          </LoadingButton>
        )}
      </div>
      <p className="text-xs text-yellow-700 mt-1">
        Working offline. Changes will sync when connection is restored.
      </p>
    </div>
  )
}