import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  RocketLaunchIcon,
  PresentationChartBarIcon,
  CloudArrowUpIcon,
  ChatBubbleBottomCenterTextIcon,
  SparklesIcon,
  ChartBarIcon,
  PhotoIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  PlayIcon,
  ArrowDownTrayIcon,
  CheckCircleIcon,
  LightBulbIcon,
  ClockIcon,
  UserGroupIcon,
  GlobeAltIcon,
  XMarkIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'

interface WelcomeScreenProps {
  onClose?: () => void
  onStartTour?: () => void
  showSkip?: boolean
}

interface FeatureHighlight {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  color: string
  bgColor: string
}

interface SampleDataset {
  id: string
  title: string
  description: string
  slides: number
  category: string
  icon: React.ComponentType<{ className?: string }>
  downloadUrl?: string
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ 
  onClose, 
  onStartTour, 
  showSkip = true 
}) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [selectedPath, setSelectedPath] = useState<string | null>(null)

  const steps = [
    { id: 'welcome', title: 'Welcome', description: 'Get started with PPT Generator' },
    { id: 'features', title: 'Features', description: 'Discover what you can do' },
    { id: 'path', title: 'Choose Path', description: 'How would you like to begin?' },
    { id: 'samples', title: 'Sample Data', description: 'Try with example content' },
  ]

  const featureHighlights: FeatureHighlight[] = [
    {
      icon: SparklesIcon,
      title: 'AI-Powered Generation',
      description: 'Transform any content into professional presentations using advanced AI',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      icon: ChartBarIcon,
      title: 'Smart Charts & Graphs',
      description: 'Automatically generate charts and visualizations from your data',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      icon: PhotoIcon,
      title: 'Intelligent Image Selection',
      description: 'AI finds and inserts relevant images to enhance your slides',
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      icon: DocumentTextIcon,
      title: 'Multiple Input Methods',
      description: 'Upload documents, paste text, or chat with AI to create presentations',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ]

  const pathOptions = [
    {
      id: 'sample',
      icon: PlayIcon,
      title: 'Start with Sample Data',
      description: 'Try the generator with pre-made examples',
      color: 'bg-gradient-to-r from-green-500 to-emerald-600',
      benefits: ['Quick start', 'See full capabilities', 'No setup required']
    },
    {
      id: 'upload',
      icon: CloudArrowUpIcon,
      title: 'Upload Your Data',
      description: 'Transform your own documents and content',
      color: 'bg-gradient-to-r from-blue-500 to-cyan-600',
      benefits: ['Use real content', 'Immediate value', 'Custom results']
    },
    {
      id: 'chat',
      icon: ChatBubbleBottomCenterTextIcon,
      title: 'Chat with AI',
      description: 'Describe what you need and let AI build it',
      color: 'bg-gradient-to-r from-purple-500 to-indigo-600',
      benefits: ['Natural interaction', 'Guided process', 'Iterative refinement']
    }
  ]

  const sampleDatasets: SampleDataset[] = [
    {
      id: 'business-report',
      title: 'Q4 Business Report',
      description: 'Complete quarterly review with financials, metrics, and projections',
      slides: 15,
      category: 'Business',
      icon: ChartBarIcon,
      downloadUrl: '/samples/q4-business-report.pdf'
    },
    {
      id: 'marketing-strategy',
      title: 'Marketing Strategy',
      description: 'Comprehensive marketing plan for product launch with analysis',
      slides: 20,
      category: 'Marketing',
      icon: RocketLaunchIcon,
      downloadUrl: '/samples/marketing-strategy.pdf'
    },
    {
      id: 'project-proposal',
      title: 'Project Proposal',
      description: 'Technical project proposal with timeline, budget, and deliverables',
      slides: 12,
      category: 'Project Management',
      icon: LightBulbIcon,
      downloadUrl: '/samples/project-proposal.pdf'
    }
  ]

  const benefits = [
    { icon: ClockIcon, text: 'Save 80% of time creating presentations' },
    { icon: UserGroupIcon, text: 'Impress your audience with professional design' },
    { icon: GlobeAltIcon, text: 'Work with content in 50+ languages' },
    { icon: CheckCircleIcon, text: 'Consistent branding and formatting' }
  ]

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handlePathSelect = (pathId: string) => {
    setSelectedPath(pathId)
    if (pathId === 'sample') {
      setCurrentStep(3) // Go to samples step
    }
  }

  const handleSampleDownload = (dataset: SampleDataset) => {
    // In a real app, this would trigger a download
    console.log('Downloading sample:', dataset.title)
    // Simulate download
    const link = document.createElement('a')
    link.href = dataset.downloadUrl || '#'
    link.download = `${dataset.id}.pdf`
    link.click()
  }

  const renderWelcomeStep = () => (
    <div className="text-center max-w-2xl mx-auto animate-fade-in">
      <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
        <PresentationChartBarIcon className="w-10 h-10 text-white" />
      </div>
      
      <h1 className="text-4xl font-bold text-gray-900 mb-4">
        Welcome to <span className="text-gradient">PPT Generator</span>
      </h1>
      
      <p className="text-xl text-gray-600 mb-8 leading-relaxed">
        Transform any content into stunning, professional presentations with the power of AI. 
        In minutes, not hours.
      </p>

      <div className="grid grid-cols-2 gap-4 mb-8">
        {benefits.map((benefit, index) => (
          <div 
            key={index}
            className="flex items-center space-x-3 p-4 bg-white rounded-xl shadow-sm border border-gray-100"
          >
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <benefit.icon className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm font-medium text-gray-700">{benefit.text}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button 
          onClick={handleNext}
          className="btn-primary inline-flex items-center px-6 py-3"
        >
          Get Started
          <ArrowRightIcon className="w-4 h-4 ml-2" />
        </button>
        
        {onStartTour && (
          <button 
            onClick={onStartTour}
            className="btn-secondary inline-flex items-center px-6 py-3"
          >
            Take a Tour
            <PlayIcon className="w-4 h-4 ml-2" />
          </button>
        )}
      </div>
    </div>
  )

  const renderFeaturesStep = () => (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Powerful Features at Your Fingertips
        </h2>
        <p className="text-lg text-gray-600">
          Discover how PPT Generator revolutionizes presentation creation
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {featureHighlights.map((feature, index) => (
          <div 
            key={index} 
            className="card p-6 hover:shadow-lg transition-all duration-300 group"
          >
            <div className="flex items-start space-x-4">
              <div className={clsx(
                'w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0',
                feature.bgColor
              )}>
                <feature.icon className={clsx('w-6 h-6', feature.color)} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center">
        <button 
          onClick={handleNext}
          className="btn-primary inline-flex items-center px-6 py-3"
        >
          Choose Your Path
          <ArrowRightIcon className="w-4 h-4 ml-2" />
        </button>
      </div>
    </div>
  )

  const renderPathStep = () => (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          How Would You Like to Begin?
        </h2>
        <p className="text-lg text-gray-600">
          Choose the approach that works best for you
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {pathOptions.map((option) => (
          <div
            key={option.id}
            onClick={() => handlePathSelect(option.id)}
            className={clsx(
              'card p-6 cursor-pointer transition-all duration-300 hover:scale-105',
              selectedPath === option.id 
                ? 'ring-2 ring-blue-500 shadow-lg' 
                : 'hover:shadow-lg'
            )}
          >
            <div className={clsx(
              'w-16 h-16 rounded-xl flex items-center justify-center text-white mb-4 mx-auto',
              option.color
            )}>
              <option.icon className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-semibold text-gray-900 mb-3 text-center">
              {option.title}
            </h3>
            
            <p className="text-gray-600 mb-4 text-center">
              {option.description}
            </p>

            <ul className="space-y-2">
              {option.benefits.map((benefit, index) => (
                <li key={index} className="flex items-center text-sm text-gray-600">
                  <CheckCircleIcon className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {selectedPath && selectedPath !== 'sample' && (
        <div className="text-center">
          <Link 
            to={selectedPath === 'upload' ? '/create?mode=upload' : '/create?mode=chat'}
            className="btn-primary inline-flex items-center px-6 py-3"
          >
            Continue to {selectedPath === 'upload' ? 'Upload' : 'AI Chat'}
            <ArrowRightIcon className="w-4 h-4 ml-2" />
          </Link>
        </div>
      )}
    </div>
  )

  const renderSamplesStep = () => (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Try with Sample Data
        </h2>
        <p className="text-lg text-gray-600">
          Download example content and see the full power of PPT Generator
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {sampleDatasets.map((dataset) => (
          <div key={dataset.id} className="card p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <dataset.icon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {dataset.category}
                </span>
                <h3 className="text-lg font-semibold text-gray-900">
                  {dataset.title}
                </h3>
              </div>
            </div>

            <p className="text-gray-600 mb-4 text-sm leading-relaxed">
              {dataset.description}
            </p>

            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500">
                {dataset.slides} slides
              </span>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                PDF Sample
              </span>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => handleSampleDownload(dataset)}
                className="flex-1 btn-secondary text-sm flex items-center justify-center"
              >
                <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                Download
              </button>
              <Link
                to={`/create?sample=${dataset.id}`}
                className="flex-1 btn-primary text-sm flex items-center justify-center"
              >
                Use Sample
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center space-y-4">
        <p className="text-sm text-gray-600">
          Download a sample, then upload it to see PPT Generator in action
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link 
            to="/create"
            className="btn-primary inline-flex items-center px-6 py-3"
          >
            Go to Create Page
            <ArrowRightIcon className="w-4 h-4 ml-2" />
          </Link>
          
          <button 
            onClick={() => setCurrentStep(2)}
            className="btn-secondary inline-flex items-center px-6 py-3"
          >
            Choose Different Path
          </button>
        </div>
      </div>
    </div>
  )

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderWelcomeStep()
      case 1:
        return renderFeaturesStep()
      case 2:
        return renderPathStep()
      case 3:
        return renderSamplesStep()
      default:
        return renderWelcomeStep()
    }
  }

  return (
    <div className="fixed inset-0 bg-gray-50 z-50 overflow-auto">
      {/* Background Pattern */}
      <div className="absolute inset-0 pattern-dots opacity-30" />
      
      {/* Header */}
      <header className="relative bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                <PresentationChartBarIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">PPT Generator</span>
            </div>

            {/* Progress Steps */}
            <div className="hidden md:flex items-center space-x-4">
              {steps.map((step, index) => (
                <div 
                  key={step.id}
                  className={clsx(
                    'flex items-center',
                    index < steps.length - 1 && 'mr-4'
                  )}
                >
                  <div className={clsx(
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium',
                    index <= currentStep
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  )}>
                    {index + 1}
                  </div>
                  {index < steps.length - 1 && (
                    <div className={clsx(
                      'w-12 h-0.5 mx-2',
                      index < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                    )} />
                  )}
                </div>
              ))}
            </div>

            {/* Close Button */}
            {showSkip && onClose && (
              <button 
                onClick={onClose}
                className="btn-ghost p-2"
                title="Skip Welcome"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {renderCurrentStep()}
        </div>
      </main>

      {/* Navigation Footer */}
      <footer className="relative bg-white border-t border-gray-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={handleBack}
              disabled={currentStep === 0}
              className={clsx(
                'btn-ghost inline-flex items-center px-4 py-2',
                currentStep === 0 && 'opacity-50 cursor-not-allowed'
              )}
            >
              ← Back
            </button>

            <div className="flex items-center space-x-2">
              {steps.map((_, index) => (
                <div
                  key={index}
                  className={clsx(
                    'w-2 h-2 rounded-full',
                    index === currentStep ? 'bg-blue-600' : 'bg-gray-300'
                  )}
                />
              ))}
            </div>

            {currentStep < steps.length - 1 && (
              <button
                onClick={handleNext}
                className="btn-ghost inline-flex items-center px-4 py-2"
              >
                Next →
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}

export default WelcomeScreen