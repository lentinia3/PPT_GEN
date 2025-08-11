import React from 'react'
import { Link } from 'react-router-dom'
import { 
  PlusIcon,
  PresentationChartBarIcon,
  DocumentTextIcon,
  CloudArrowUpIcon,
  ChatBubbleBottomCenterTextIcon,
  SparklesIcon,
  ArrowRightIcon,
  PlayIcon,
  RocketLaunchIcon,
  LightBulbIcon,
  MagnifyingGlassIcon,
  FolderOpenIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'

interface EmptyStateProps {
  variant: 'dashboard' | 'search' | 'error' | 'first-time' | 'getting-started'
  title?: string
  description?: string
  searchQuery?: string
  onRetry?: () => void
  onStartTour?: () => void
  className?: string
}

interface QuickAction {
  id: string
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  href: string
  color: string
  bgColor: string
}

const EmptyState: React.FC<EmptyStateProps> = ({
  variant,
  title,
  description,
  searchQuery,
  onRetry,
  onStartTour,
  className
}) => {
  const quickActions: QuickAction[] = [
    {
      id: 'upload',
      title: 'Upload Documents',
      description: 'Transform PDFs, Word docs, and text files',
      icon: CloudArrowUpIcon,
      href: '/create?mode=upload',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      id: 'chat',
      title: 'Chat with AI',
      description: 'Describe your presentation needs',
      icon: ChatBubbleBottomCenterTextIcon,
      href: '/create?mode=chat',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      id: 'samples',
      title: 'Try Sample Data',
      description: 'Start with example content',
      icon: PlayIcon,
      href: '/create?mode=sample',
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    }
  ]

  const firstTimeFeatures = [
    {
      icon: SparklesIcon,
      title: 'AI-Powered Generation',
      description: 'Advanced AI creates professional slides automatically'
    },
    {
      icon: DocumentTextIcon,
      title: 'Multiple Input Methods',
      description: 'Upload files, paste text, or chat with our AI assistant'
    },
    {
      icon: RocketLaunchIcon,
      title: 'Ready in Minutes',
      description: 'Generate complete presentations 10x faster than manual creation'
    }
  ]

  const renderIcon = () => {
    switch (variant) {
      case 'search':
        return <MagnifyingGlassIcon className="w-12 h-12 text-gray-400" />
      case 'error':
        return <ExclamationTriangleIcon className="w-12 h-12 text-red-400" />
      case 'first-time':
      case 'getting-started':
        return <PresentationChartBarIcon className="w-12 h-12 text-blue-500" />
      case 'dashboard':
      default:
        return <FolderOpenIcon className="w-12 h-12 text-gray-400" />
    }
  }

  const renderContent = () => {
    switch (variant) {
      case 'search':
        return (
          <>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {title || 'No presentations found'}
            </h3>
            <p className="text-gray-600 mb-6">
              {description || (
                searchQuery
                  ? `We couldn't find any presentations matching "${searchQuery}". Try adjusting your search terms or create a new presentation.`
                  : 'No presentations match your current filters. Try adjusting your search criteria.'
              )}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/create" className="btn-primary inline-flex items-center">
                <PlusIcon className="w-4 h-4 mr-2" />
                Create New Presentation
              </Link>
              <button 
                onClick={() => window.history.back()}
                className="btn-secondary inline-flex items-center"
              >
                Clear Filters
              </button>
            </div>
          </>
        )

      case 'error':
        return (
          <>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {title || 'Something went wrong'}
            </h3>
            <p className="text-gray-600 mb-6">
              {description || 'We encountered an error while loading your presentations. Please try again.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {onRetry && (
                <button onClick={onRetry} className="btn-primary">
                  Try Again
                </button>
              )}
              <Link to="/create" className="btn-secondary inline-flex items-center">
                <PlusIcon className="w-4 h-4 mr-2" />
                Create New Presentation
              </Link>
            </div>
          </>
        )

      case 'first-time':
        return (
          <>
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <PresentationChartBarIcon className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              {title || 'Welcome to PPT Generator!'}
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              {description || 'Transform any content into stunning presentations with AI. Let\'s create your first one!'}
            </p>

            {/* Feature highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 max-w-2xl mx-auto">
              {firstTimeFeatures.map((feature, index) => (
                <div key={index} className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <feature.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h4 className="font-medium text-gray-900 mb-2">{feature.title}</h4>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/create" className="btn-primary inline-flex items-center px-6 py-3">
                <PlusIcon className="w-4 h-4 mr-2" />
                Create Your First Presentation
              </Link>
              {onStartTour && (
                <button 
                  onClick={onStartTour}
                  className="btn-secondary inline-flex items-center px-6 py-3"
                >
                  <PlayIcon className="w-4 h-4 mr-2" />
                  Take a Tour
                </button>
              )}
            </div>
          </>
        )

      case 'getting-started':
        return (
          <>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              {title || 'Ready to create amazing presentations?'}
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              {description || 'Choose how you\'d like to get started. Each method is designed to give you professional results in minutes.'}
            </p>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-8">
              {quickActions.map((action) => (
                <Link
                  key={action.id}
                  to={action.href}
                  className="card p-6 text-center hover:shadow-lg transition-all duration-300 group"
                >
                  <div className={clsx(
                    'w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300',
                    action.bgColor
                  )}>
                    <action.icon className={clsx('w-7 h-7', action.color)} />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {action.title}
                  </h4>
                  <p className="text-sm text-gray-600 mb-4">
                    {action.description}
                  </p>
                  <div className="flex items-center justify-center text-blue-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    Get Started
                    <ArrowRightIcon className="w-4 h-4 ml-1" />
                  </div>
                </Link>
              ))}
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-500 mb-4">
                Need help choosing? Our AI can guide you through the process.
              </p>
              {onStartTour && (
                <button 
                  onClick={onStartTour}
                  className="text-blue-600 hover:text-blue-700 font-medium text-sm inline-flex items-center"
                >
                  <LightBulbIcon className="w-4 h-4 mr-1" />
                  Take the guided tour
                </button>
              )}
            </div>
          </>
        )

      case 'dashboard':
      default:
        return (
          <>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {title || 'No presentations yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {description || 'Create your first AI-powered presentation to get started. It only takes a few minutes!'}
            </p>
            <Link to="/create" className="btn-primary inline-flex items-center">
              <PlusIcon className="w-4 h-4 mr-2" />
              Create Your First Presentation
            </Link>
          </>
        )
    }
  }

  return (
    <div className={clsx(
      'text-center py-12 px-6',
      variant === 'first-time' || variant === 'getting-started' ? 'py-16' : '',
      className
    )}>
      <div className={clsx(
        'max-w-md mx-auto',
        variant === 'first-time' || variant === 'getting-started' ? 'max-w-4xl' : ''
      )}>
        {/* Icon */}
        <div className="flex justify-center mb-6">
          {variant === 'first-time' ? null : (
            <div className={clsx(
              'w-16 h-16 rounded-full flex items-center justify-center',
              variant === 'error' 
                ? 'bg-red-100' 
                : variant === 'getting-started'
                ? 'bg-blue-100'
                : 'bg-gray-100'
            )}>
              {renderIcon()}
            </div>
          )}
        </div>

        {/* Content */}
        {renderContent()}
      </div>

      {/* Background decoration for special variants */}
      {(variant === 'first-time' || variant === 'getting-started') && (
        <div className="absolute inset-0 -z-10 pattern-dots opacity-20 pointer-events-none" />
      )}
    </div>
  )
}

export default EmptyState