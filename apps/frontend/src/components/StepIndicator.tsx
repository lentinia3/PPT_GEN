import React from 'react'
import { 
  CheckCircleIcon, 
  ClockIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'

interface Step {
  id: string
  name: string
  description: string
  icon?: React.ComponentType<any>
}

interface StepIndicatorProps {
  steps: Step[]
  currentStep: number
  completedSteps?: number[]
  errorStep?: number
  onStepClick?: (stepIndex: number) => void
  showDescriptions?: boolean
  orientation?: 'horizontal' | 'vertical'
  size?: 'sm' | 'md' | 'lg'
}

const StepIndicator: React.FC<StepIndicatorProps> = ({
  steps,
  currentStep,
  completedSteps = [],
  errorStep,
  onStepClick,
  showDescriptions = true,
  orientation = 'horizontal',
  size = 'md'
}) => {
  const getStepStatus = (stepIndex: number) => {
    if (errorStep === stepIndex) return 'error'
    if (completedSteps.includes(stepIndex)) return 'completed'
    if (stepIndex === currentStep) return 'current'
    if (stepIndex < currentStep) return 'completed'
    return 'pending'
  }

  const getStepIcon = (step: Step, stepIndex: number, status: string) => {
    if (status === 'error') {
      return <ExclamationTriangleIcon className="w-5 h-5" />
    }
    
    if (status === 'completed') {
      return <CheckCircleIcon className="w-5 h-5" />
    }
    
    if (status === 'current') {
      return <ClockIcon className="w-5 h-5 animate-pulse" />
    }

    if (step.icon) {
      const Icon = step.icon
      return <Icon className="w-5 h-5" />
    }

    return <span className="text-sm font-medium">{stepIndex + 1}</span>
  }

  const sizeClasses = {
    sm: {
      container: 'p-3',
      circle: 'w-8 h-8',
      text: 'text-sm',
      description: 'text-xs'
    },
    md: {
      container: 'p-4',
      circle: 'w-10 h-10',
      text: 'text-base',
      description: 'text-sm'
    },
    lg: {
      container: 'p-6',
      circle: 'w-12 h-12',
      text: 'text-lg',
      description: 'text-base'
    }
  }

  const currentSize = sizeClasses[size]

  if (orientation === 'vertical') {
    return (
      <div className="space-y-4">
        {steps.map((step, index) => {
          const status = getStepStatus(index)
          const isClickable = onStepClick && (status === 'completed' || status === 'current')
          
          return (
            <div key={step.id} className="flex items-start space-x-4">
              {/* Step Indicator */}
              <div className="flex-shrink-0 flex flex-col items-center">
                <button
                  onClick={() => isClickable && onStepClick(index)}
                  disabled={!isClickable}
                  className={clsx(
                    'rounded-full flex items-center justify-center transition-all duration-200',
                    currentSize.circle,
                    {
                      'bg-red-100 text-red-600 border-2 border-red-300': status === 'error',
                      'bg-green-100 text-green-600 border-2 border-green-300': status === 'completed',
                      'bg-blue-100 text-blue-600 border-2 border-blue-400 shadow-lg scale-110': status === 'current',
                      'bg-gray-100 text-gray-400 border-2 border-gray-300': status === 'pending',
                    },
                    isClickable && 'hover:scale-105 cursor-pointer',
                    !isClickable && 'cursor-default'
                  )}
                >
                  {getStepIcon(step, index, status)}
                </button>
                
                {/* Connecting Line */}
                {index < steps.length - 1 && (
                  <div className={clsx(
                    'w-0.5 h-8 mt-2',
                    status === 'completed' ? 'bg-green-300' : 'bg-gray-300'
                  )} />
                )}
              </div>

              {/* Step Content */}
              <div className={clsx('flex-1 min-w-0', currentSize.container)}>
                <h3 className={clsx(
                  'font-medium',
                  currentSize.text,
                  {
                    'text-red-700': status === 'error',
                    'text-green-700': status === 'completed',
                    'text-blue-700': status === 'current',
                    'text-gray-500': status === 'pending'
                  }
                )}>
                  {step.name}
                </h3>
                
                {showDescriptions && (
                  <p className={clsx(
                    'mt-1',
                    currentSize.description,
                    {
                      'text-red-600': status === 'error',
                      'text-green-600': status === 'completed',
                      'text-blue-600': status === 'current',
                      'text-gray-400': status === 'pending'
                    }
                  )}>
                    {step.description}
                  </p>
                )}

                {status === 'error' && (
                  <div className="mt-2 text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                    Please resolve errors before proceeding
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  // Horizontal layout
  return (
    <div className="flex items-center justify-between w-full">
      {steps.map((step, index) => {
        const status = getStepStatus(index)
        const isClickable = onStepClick && (status === 'completed' || status === 'current')
        
        return (
          <div key={step.id} className="flex items-center flex-1">
            {/* Step */}
            <div className="flex flex-col items-center space-y-2 flex-shrink-0">
              <button
                onClick={() => isClickable && onStepClick(index)}
                disabled={!isClickable}
                className={clsx(
                  'rounded-full flex items-center justify-center transition-all duration-200',
                  currentSize.circle,
                  {
                    'bg-red-100 text-red-600 border-2 border-red-300': status === 'error',
                    'bg-green-100 text-green-600 border-2 border-green-300': status === 'completed',
                    'bg-blue-100 text-blue-600 border-2 border-blue-400 shadow-lg scale-110': status === 'current',
                    'bg-gray-100 text-gray-400 border-2 border-gray-300': status === 'pending',
                  },
                  isClickable && 'hover:scale-105 cursor-pointer',
                  !isClickable && 'cursor-default'
                )}
              >
                {getStepIcon(step, index, status)}
              </button>
              
              <div className="text-center">
                <h3 className={clsx(
                  'font-medium whitespace-nowrap',
                  currentSize.text,
                  {
                    'text-red-700': status === 'error',
                    'text-green-700': status === 'completed',
                    'text-blue-700': status === 'current',
                    'text-gray-500': status === 'pending'
                  }
                )}>
                  {step.name}
                </h3>
                
                {showDescriptions && (
                  <p className={clsx(
                    'mt-1 whitespace-nowrap max-w-24 truncate',
                    currentSize.description,
                    {
                      'text-red-600': status === 'error',
                      'text-green-600': status === 'completed',
                      'text-blue-600': status === 'current',
                      'text-gray-400': status === 'pending'
                    }
                  )}>
                    {step.description}
                  </p>
                )}
              </div>
            </div>

            {/* Connecting Line */}
            {index < steps.length - 1 && (
              <div className={clsx(
                'h-0.5 flex-1 mx-4',
                status === 'completed' ? 'bg-green-300' : 'bg-gray-300'
              )} />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default StepIndicator