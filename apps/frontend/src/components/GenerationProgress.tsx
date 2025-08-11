import React, { useState, useEffect } from 'react'
import { 
  SparklesIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  DocumentTextIcon,
  PhotoIcon,
  ChartBarIcon,
  PresentationChartLineIcon,
  ArrowDownTrayIcon,
  EyeIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'
import type { GenerationJob, GenerationStep } from '../types'

interface GenerationProgressProps {
  job: GenerationJob | null
  onComplete?: (presentationId: string) => void
  onError?: (error: string) => void
  className?: string
  showSlidePreview?: boolean
}

interface SlidePreview {
  id: string
  title: string
  content: string
  slideNumber: number
  status: 'pending' | 'generating' | 'completed'
  thumbnail?: string
}

const GenerationProgress: React.FC<GenerationProgressProps> = ({
  job,
  onComplete,
  onError,
  className = '',
  showSlidePreview = true
}) => {
  const [currentSlidePreview, setCurrentSlidePreview] = useState<SlidePreview[]>([])
  const [estimatedTimeRemaining, setEstimatedTimeRemaining] = useState<number>(0)

  // Mock slide previews for demonstration
  useEffect(() => {
    if (job && job.status === 'processing') {
      // Simulate slide generation progress
      const totalSlides = 8 // This would come from settings
      const completedSlides = Math.floor((job.progress / 100) * totalSlides)
      
      const mockSlides: SlidePreview[] = Array.from({ length: totalSlides }, (_, i) => ({
        id: `slide-${i + 1}`,
        title: i === 0 ? 'Title Slide' : 
              i === 1 ? 'Introduction' :
              i === totalSlides - 1 ? 'Thank You' :
              `Slide ${i + 1}`,
        content: i === 0 ? 'Main presentation title with subtitle' :
                i === 1 ? 'Overview of key topics to be covered' :
                i === totalSlides - 1 ? 'Questions and contact information' :
                `Content for slide ${i + 1} based on your input`,
        slideNumber: i + 1,
        status: i < completedSlides ? 'completed' : 
               i === completedSlides ? 'generating' : 'pending'
      }))
      
      setCurrentSlidePreview(mockSlides)

      // Calculate estimated time remaining
      if (job.progress > 0) {
        const elapsedTime = Date.now() - new Date(job.createdAt).getTime()
        const totalEstimatedTime = (elapsedTime / job.progress) * 100
        const remaining = Math.max(0, totalEstimatedTime - elapsedTime)
        setEstimatedTimeRemaining(Math.round(remaining / 1000))
      }
    }
  }, [job])

  // Handle job completion or error
  useEffect(() => {
    if (job?.status === 'completed' && onComplete) {
      onComplete(job.presentationId)
    } else if (job?.status === 'failed' && onError) {
      onError(job.error || 'Generation failed')
    }
  }, [job?.status, onComplete, onError])

  const getStepIcon = (step: GenerationStep) => {
    switch (step.name.toLowerCase()) {
      case 'analyzing content':
      case 'content analysis':
        return DocumentTextIcon
      case 'generating slides':
      case 'slide creation':
        return PresentationChartLineIcon
      case 'adding images':
      case 'image generation':
        return PhotoIcon
      case 'creating charts':
      case 'chart generation':
        return ChartBarIcon
      case 'finalizing':
      case 'final processing':
        return SparklesIcon
      default:
        return ClockIcon
    }
  }

  const formatTime = (seconds: number): string => {
    if (seconds < 60) return `${seconds}s`
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}m ${remainingSeconds}s`
  }

  if (!job) {
    return null
  }

  if (job.status === 'queued') {
    return (
      <div className={clsx('bg-blue-50 border border-blue-200 rounded-lg p-6', className)}>
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <ClockIcon className="w-4 h-4 text-white" />
          </div>
          <div>
            <h4 className="text-lg font-medium text-blue-900">Queued for Processing</h4>
            <p className="text-sm text-blue-700">Your presentation is in the queue and will start shortly...</p>
          </div>
        </div>
      </div>
    )
  }

  if (job.status === 'failed') {
    return (
      <div className={clsx('bg-red-50 border border-red-200 rounded-lg p-6', className)}>
        <div className="flex items-start space-x-3">
          <ExclamationTriangleIcon className="w-8 h-8 text-red-600 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h4 className="text-lg font-medium text-red-900">Generation Failed</h4>
            <p className="text-sm text-red-700 mt-1">
              {job.error || 'An unexpected error occurred during generation.'}
            </p>
            
            <div className="mt-4 flex space-x-3">
              <button
                onClick={() => window.location.reload()}
                className="text-sm bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Try Again
              </button>
              <button
                onClick={() => window.history.back()}
                className="text-sm border border-red-300 text-red-700 px-4 py-2 rounded-lg hover:bg-red-100"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (job.status === 'completed') {
    return (
      <div className={clsx('bg-green-50 border border-green-200 rounded-lg p-6', className)}>
        <div className="flex items-start space-x-3">
          <CheckCircleIcon className="w-8 h-8 text-green-600 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h4 className="text-lg font-medium text-green-900">Generation Complete!</h4>
            <p className="text-sm text-green-700 mt-1">
              Your presentation has been generated successfully.
            </p>
            
            <div className="mt-4 flex space-x-3">
              <button
                onClick={() => onComplete?.(job.presentationId)}
                className="flex items-center space-x-2 text-sm bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                <EyeIcon className="w-4 h-4" />
                <span>View Presentation</span>
              </button>
              <button
                onClick={() => {
                  // Handle download
                  console.log('Download presentation')
                }}
                className="flex items-center space-x-2 text-sm border border-green-300 text-green-700 px-4 py-2 rounded-lg hover:bg-green-100"
              >
                <ArrowDownTrayIcon className="w-4 h-4" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Processing state
  return (
    <div className={clsx('bg-blue-50 border border-blue-200 rounded-lg p-6 space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <SparklesIcon className="w-4 h-4 text-white animate-pulse" />
          </div>
          <div>
            <h4 className="text-lg font-medium text-blue-900">Generating Your Presentation</h4>
            <p className="text-sm text-blue-700">
              Please wait while we create your slides...
              {estimatedTimeRemaining > 0 && (
                <span className="ml-2">
                  (~{formatTime(estimatedTimeRemaining)} remaining)
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-blue-900">{job.progress}%</p>
          <p className="text-sm text-blue-600">Complete</p>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm">
          <span className="text-blue-700 capitalize">{job.status}</span>
          {job.currentStep && (
            <span className="text-blue-600">{job.currentStep}</span>
          )}
        </div>
        <div className="w-full bg-blue-200 rounded-full h-3">
          <div 
            className="bg-blue-600 h-3 rounded-full transition-all duration-1000 relative overflow-hidden"
            style={{ width: `${job.progress}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Step Progress */}
      {job.steps && job.steps.length > 0 && (
        <div className="space-y-3">
          <h5 className="text-sm font-medium text-blue-900">Generation Steps:</h5>
          <div className="space-y-2">
            {job.steps.map((step, index) => {
              const Icon = getStepIcon(step)
              return (
                <div key={step.id} className="flex items-center space-x-3 text-sm">
                  <div className={clsx(
                    'w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0',
                    {
                      'bg-green-100 text-green-600': step.status === 'completed',
                      'bg-blue-100 text-blue-600': step.status === 'processing',
                      'bg-gray-100 text-gray-400': step.status === 'pending',
                      'bg-red-100 text-red-600': step.status === 'error'
                    }
                  )}>
                    {step.status === 'completed' ? (
                      <CheckCircleIcon className="w-4 h-4" />
                    ) : step.status === 'error' ? (
                      <ExclamationTriangleIcon className="w-4 h-4" />
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className={clsx(
                      'font-medium',
                      {
                        'text-green-700': step.status === 'completed',
                        'text-blue-700': step.status === 'processing',
                        'text-gray-500': step.status === 'pending',
                        'text-red-700': step.status === 'error'
                      }
                    )}>
                      {step.name}
                    </p>
                    <p className={clsx(
                      'text-xs truncate',
                      {
                        'text-green-600': step.status === 'completed',
                        'text-blue-600': step.status === 'processing',
                        'text-gray-400': step.status === 'pending',
                        'text-red-600': step.status === 'error'
                      }
                    )}>
                      {step.description}
                    </p>
                  </div>
                  
                  <div className="flex-shrink-0">
                    {step.status === 'processing' && (
                      <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    )}
                    {step.status === 'completed' && (
                      <span className="text-xs text-green-600">✓</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Slide Preview */}
      {showSlidePreview && currentSlidePreview.length > 0 && (
        <div className="space-y-3">
          <h5 className="text-sm font-medium text-blue-900">Slide Progress:</h5>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {currentSlidePreview.map((slide) => (
              <div
                key={slide.id}
                className={clsx(
                  'border rounded-lg p-3 text-center transition-all duration-300',
                  {
                    'border-green-300 bg-green-50': slide.status === 'completed',
                    'border-blue-300 bg-blue-50 animate-pulse': slide.status === 'generating',
                    'border-gray-200 bg-gray-50': slide.status === 'pending'
                  }
                )}
              >
                <div className={clsx(
                  'w-8 h-6 mx-auto mb-2 rounded border-2 flex items-center justify-center',
                  {
                    'border-green-400 bg-green-100': slide.status === 'completed',
                    'border-blue-400 bg-blue-100': slide.status === 'generating',
                    'border-gray-300 bg-gray-100': slide.status === 'pending'
                  }
                )}>
                  <span className={clsx(
                    'text-xs font-medium',
                    {
                      'text-green-600': slide.status === 'completed',
                      'text-blue-600': slide.status === 'generating',
                      'text-gray-500': slide.status === 'pending'
                    }
                  )}>
                    {slide.slideNumber}
                  </span>
                </div>
                
                <p className={clsx(
                  'text-xs font-medium truncate',
                  {
                    'text-green-700': slide.status === 'completed',
                    'text-blue-700': slide.status === 'generating',
                    'text-gray-500': slide.status === 'pending'
                  }
                )}>
                  {slide.title}
                </p>
                
                <div className="mt-1 flex items-center justify-center">
                  {slide.status === 'completed' && (
                    <CheckCircleIcon className="w-3 h-3 text-green-600" />
                  )}
                  {slide.status === 'generating' && (
                    <div className="w-3 h-3 border border-blue-600 border-t-transparent rounded-full animate-spin" />
                  )}
                  {slide.status === 'pending' && (
                    <ClockIcon className="w-3 h-3 text-gray-400" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Fun Loading Messages */}
      <div className="text-center text-sm text-blue-600">
        {job.progress < 25 && "🧠 Analyzing your content..."}
        {job.progress >= 25 && job.progress < 50 && "✨ Creating slide structure..."}
        {job.progress >= 50 && job.progress < 75 && "🎨 Designing your slides..."}
        {job.progress >= 75 && "🔧 Adding finishing touches..."}
      </div>
    </div>
  )
}

export default GenerationProgress