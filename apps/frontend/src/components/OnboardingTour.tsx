import React, { useState, useEffect, useRef } from 'react'
import { 
  XMarkIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  CheckIcon,
  InformationCircleIcon,
  PresentationChartBarIcon,
  PlusIcon,
  CloudArrowUpIcon,
  ChatBubbleBottomCenterTextIcon,
  Cog6ToothIcon,
  HomeIcon,
  SparklesIcon,
  RocketLaunchIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'

interface OnboardingTourProps {
  onComplete?: () => void
  onSkip?: () => void
  autoStart?: boolean
  className?: string
}

interface TourStep {
  id: string
  title: string
  content: string
  target?: string // CSS selector for the element to highlight
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'center'
  icon?: React.ComponentType<{ className?: string }>
  action?: {
    label: string
    onClick?: () => void
    href?: string
  }
  showSkip?: boolean
}

interface TooltipPosition {
  top: number
  left: number
  placement: 'top' | 'bottom' | 'left' | 'right' | 'center'
}

const OnboardingTour: React.FC<OnboardingTourProps> = ({
  onComplete,
  onSkip,
  autoStart = true,
  className
}) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [isActive, setIsActive] = useState(false)
  const [tooltipPosition, setTooltipPosition] = useState<TooltipPosition>({
    top: 0,
    left: 0,
    placement: 'center'
  })
  const [highlightBounds, setHighlightBounds] = useState<DOMRect | null>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  const tourSteps: TourStep[] = [
    {
      id: 'welcome',
      title: 'Welcome to PPT Generator!',
      content: 'Let\'s take a quick tour to show you how to create amazing presentations with AI. This will only take 2 minutes.',
      placement: 'center',
      icon: PresentationChartBarIcon,
      showSkip: true
    },
    {
      id: 'header',
      title: 'Main Navigation',
      content: 'This is your main navigation. The logo takes you to the dashboard, and the "New Presentation" button starts the creation process.',
      target: 'header',
      placement: 'bottom',
      icon: HomeIcon
    },
    {
      id: 'create-button',
      title: 'Create Presentations',
      content: 'Click here anytime to start creating a new presentation. You can upload files, chat with AI, or use sample data.',
      target: 'a[href="/create"], button[aria-label="New Presentation"]',
      placement: 'bottom',
      icon: PlusIcon,
      action: {
        label: 'Try It',
        href: '/create'
      }
    },
    {
      id: 'sidebar',
      title: 'Project Navigation',
      content: 'Use the sidebar to navigate between your dashboard and creation tools. Recent projects will appear here as you work.',
      target: 'aside nav, .sidebar',
      placement: 'right',
      icon: InformationCircleIcon
    },
    {
      id: 'dashboard',
      title: 'Your Dashboard',
      content: 'This is where all your presentations live. You can search, filter, and manage your projects from here.',
      target: 'main, .dashboard-content',
      placement: 'top',
      icon: SparklesIcon
    },
    {
      id: 'input-methods',
      title: 'Three Ways to Create',
      content: 'PPT Generator offers three powerful ways to create presentations: Upload documents, Chat with AI, or start with sample data. Each method is optimized for different workflows.',
      placement: 'center',
      icon: CloudArrowUpIcon
    },
    {
      id: 'ai-features',
      title: 'AI-Powered Features',
      content: 'Our AI automatically generates professional slides, finds relevant images, creates charts from data, and maintains consistent formatting throughout your presentation.',
      placement: 'center',
      icon: SparklesIcon
    },
    {
      id: 'settings',
      title: 'Settings & Help',
      content: 'Access settings and help from these buttons. You can customize your preferences and find detailed guides.',
      target: 'button[aria-label="Settings"], .settings-button, .help-button',
      placement: 'bottom',
      icon: Cog6ToothIcon
    },
    {
      id: 'completion',
      title: 'You\'re All Set!',
      content: 'That\'s it! You\'re ready to create amazing presentations. Remember: upload any document, describe your needs to our AI, or try our sample data to get started.',
      placement: 'center',
      icon: CheckIcon,
      action: {
        label: 'Start Creating',
        href: '/create'
      }
    }
  ]

  const currentTourStep = tourSteps[currentStep]

  useEffect(() => {
    if (autoStart) {
      setIsActive(true)
    }
  }, [autoStart])

  useEffect(() => {
    if (!isActive || !currentTourStep?.target) return

    const updateTooltipPosition = () => {
      const targetElement = document.querySelector(currentTourStep.target!)
      if (!targetElement || !tooltipRef.current) return

      const targetRect = targetElement.getBoundingClientRect()
      const tooltipRect = tooltipRef.current.getBoundingClientRect()
      const viewport = {
        width: window.innerWidth,
        height: window.innerHeight
      }

      setHighlightBounds(targetRect)

      let placement = currentTourStep.placement || 'bottom'
      let top = 0
      let left = 0

      // Calculate position based on placement
      switch (placement) {
        case 'top':
          top = targetRect.top - tooltipRect.height - 20
          left = targetRect.left + (targetRect.width - tooltipRect.width) / 2
          break
        case 'bottom':
          top = targetRect.bottom + 20
          left = targetRect.left + (targetRect.width - tooltipRect.width) / 2
          break
        case 'left':
          top = targetRect.top + (targetRect.height - tooltipRect.height) / 2
          left = targetRect.left - tooltipRect.width - 20
          break
        case 'right':
          top = targetRect.top + (targetRect.height - tooltipRect.height) / 2
          left = targetRect.right + 20
          break
      }

      // Ensure tooltip stays within viewport
      if (left < 20) left = 20
      if (left + tooltipRect.width > viewport.width - 20) {
        left = viewport.width - tooltipRect.width - 20
      }
      if (top < 20) {
        top = 20
        placement = 'bottom'
      }
      if (top + tooltipRect.height > viewport.height - 20) {
        top = viewport.height - tooltipRect.height - 20
        placement = 'top'
      }

      setTooltipPosition({ top, left, placement })
    }

    // Initial position calculation
    setTimeout(updateTooltipPosition, 100)

    // Update position on scroll/resize
    window.addEventListener('scroll', updateTooltipPosition)
    window.addEventListener('resize', updateTooltipPosition)

    return () => {
      window.removeEventListener('scroll', updateTooltipPosition)
      window.removeEventListener('resize', updateTooltipPosition)
    }
  }, [currentStep, isActive, currentTourStep])

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      handleComplete()
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleComplete = () => {
    setIsActive(false)
    onComplete?.()
  }

  const handleSkip = () => {
    setIsActive(false)
    onSkip?.()
  }

  const handleActionClick = () => {
    if (currentTourStep.action?.onClick) {
      currentTourStep.action.onClick()
    }
    if (currentTourStep.action?.href) {
      window.location.href = currentTourStep.action.href
    }
  }

  const renderTooltipArrow = () => {
    const { placement } = tooltipPosition
    const arrowClasses = 'absolute w-0 h-0 border-8'

    switch (placement) {
      case 'top':
        return (
          <div className={`${arrowClasses} border-l-transparent border-r-transparent border-b-transparent border-t-white -bottom-2 left-1/2 transform -translate-x-1/2`} />
        )
      case 'bottom':
        return (
          <div className={`${arrowClasses} border-l-transparent border-r-transparent border-t-transparent border-b-white -top-2 left-1/2 transform -translate-x-1/2`} />
        )
      case 'left':
        return (
          <div className={`${arrowClasses} border-l-white border-r-transparent border-t-transparent border-b-transparent -right-2 top-1/2 transform -translate-y-1/2`} />
        )
      case 'right':
        return (
          <div className={`${arrowClasses} border-r-white border-l-transparent border-t-transparent border-b-transparent -left-2 top-1/2 transform -translate-y-1/2`} />
        )
      default:
        return null
    }
  }

  if (!isActive) return null

  return (
    <div className={clsx('fixed inset-0 z-50', className)}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm" />

      {/* Highlight */}
      {highlightBounds && currentTourStep.target && (
        <>
          {/* Highlight ring */}
          <div
            className="absolute border-4 border-blue-500 rounded-lg pointer-events-none animate-pulse"
            style={{
              top: highlightBounds.top - 8,
              left: highlightBounds.left - 8,
              width: highlightBounds.width + 16,
              height: highlightBounds.height + 16,
              zIndex: 51
            }}
          />
          {/* Clear area */}
          <div
            className="absolute bg-transparent pointer-events-none"
            style={{
              top: highlightBounds.top,
              left: highlightBounds.left,
              width: highlightBounds.width,
              height: highlightBounds.height,
              zIndex: 52,
              boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)'
            }}
          />
        </>
      )}

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className="absolute bg-white rounded-xl shadow-2xl border border-gray-200 max-w-sm w-full mx-4 animate-scale-in"
        style={{
          top: currentTourStep.placement === 'center' ? '50%' : tooltipPosition.top,
          left: currentTourStep.placement === 'center' ? '50%' : tooltipPosition.left,
          transform: currentTourStep.placement === 'center' ? 'translate(-50%, -50%)' : 'none',
          zIndex: 53
        }}
      >
        {currentTourStep.placement !== 'center' && renderTooltipArrow()}

        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              {currentTourStep.icon && (
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <currentTourStep.icon className="w-5 h-5 text-blue-600" />
                </div>
              )}
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {currentTourStep.title}
                </h3>
                <div className="flex items-center text-xs text-gray-500 mt-1">
                  <span>{currentStep + 1} of {tourSteps.length}</span>
                </div>
              </div>
            </div>
            <button
              onClick={handleComplete}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <p className="text-gray-600 mb-6 leading-relaxed">
            {currentTourStep.content}
          </p>

          {/* Progress bar */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-gray-500 mb-2">
              <span>Progress</span>
              <span>{Math.round(((currentStep + 1) / tourSteps.length) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentStep + 1) / tourSteps.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {currentStep > 0 && (
                <button
                  onClick={handlePrev}
                  className="btn-ghost inline-flex items-center px-3 py-2"
                >
                  <ArrowLeftIcon className="w-4 h-4 mr-1" />
                  Back
                </button>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {currentTourStep.showSkip && (
                <button
                  onClick={handleSkip}
                  className="text-gray-500 hover:text-gray-700 text-sm px-3 py-2"
                >
                  Skip Tour
                </button>
              )}

              {currentTourStep.action ? (
                <button
                  onClick={handleActionClick}
                  className="btn-primary inline-flex items-center px-4 py-2"
                >
                  {currentTourStep.action.label}
                  <ArrowRightIcon className="w-4 h-4 ml-2" />
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="btn-primary inline-flex items-center px-4 py-2"
                >
                  {currentStep === tourSteps.length - 1 ? 'Finish' : 'Next'}
                  {currentStep === tourSteps.length - 1 ? (
                    <CheckIcon className="w-4 h-4 ml-2" />
                  ) : (
                    <ArrowRightIcon className="w-4 h-4 ml-2" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Step indicators for center-placed tooltips */}
      {currentTourStep.placement === 'center' && (
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
          <div className="flex items-center space-x-2 bg-white bg-opacity-90 rounded-full px-4 py-2 backdrop-blur">
            {tourSteps.map((_, index) => (
              <div
                key={index}
                className={clsx(
                  'w-2 h-2 rounded-full transition-colors duration-200',
                  index === currentStep ? 'bg-blue-600' : 'bg-gray-300'
                )}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default OnboardingTour