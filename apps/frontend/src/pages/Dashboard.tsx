import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  PlusIcon,
  PresentationChartBarIcon,
  DocumentDuplicateIcon,
  TrashIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ClockIcon,
  RocketLaunchIcon,
  ArrowTrendingUpIcon,
  UsersIcon,
  CloudArrowUpIcon,
  CpuChipIcon,
  CheckCircleIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid'
import { clsx } from 'clsx'
import { usePresentations, usePresentation } from '../hooks/usePresentation'
import { isFirstTimeUser, hasSeenWelcome, markWelcomeAsSeen, addToRecentPresentations, removeFromRecentPresentations } from '../utils/localStorage'
import WelcomeScreen from '../components/WelcomeScreen'
import EmptyState from '../components/EmptyState'
import Analytics from '../components/dashboard/Analytics'
import type { Presentation } from '../types'

// Enhanced dashboard statistics with business intelligence
interface DashboardStats {
  totalPresentations: number
  thisMonth: number
  avgGenerationTime: string
  successRate: number
  productivity: {
    timeSaved: number
    presentationsPerWeek: number
    userAdoption: number
  }
  performance: {
    avgResponseTime: string
    systemUptime: number
    queueDepth: number
  }
}

const calculateEnhancedStats = (presentations: Presentation[]): DashboardStats => {
  const now = new Date()
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  
  const thisMonthPresentations = presentations.filter(p => 
    new Date(p.createdAt) >= thisMonth
  )
  
  const thisWeekPresentations = presentations.filter(p => 
    new Date(p.createdAt) >= thisWeek
  )
  
  const completedPresentations = presentations.filter(p => p.status === 'completed')
  const successRate = presentations.length > 0 
    ? Math.round((completedPresentations.length / presentations.length) * 100)
    : 0
  
  // Business intelligence calculations
  const avgTimePerPresentation = 2.3 // minutes - would come from actual metrics
  const manualTimePerPresentation = 120 // minutes typical manual creation
  const timeSaved = presentations.length * (manualTimePerPresentation - avgTimePerPresentation)
  
  return {
    totalPresentations: presentations.length,
    thisMonth: thisMonthPresentations.length,
    avgGenerationTime: `${avgTimePerPresentation} min`,
    successRate,
    productivity: {
      timeSaved: Math.round(timeSaved / 60), // hours saved
      presentationsPerWeek: thisWeekPresentations.length,
      userAdoption: Math.min(95, presentations.length * 5) // simulated adoption rate
    },
    performance: {
      avgResponseTime: '0.8s',
      systemUptime: 99.9,
      queueDepth: Math.floor(Math.random() * 3) // simulated queue depth
    }
  }
}

const Dashboard: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('updated')
  const [showWelcome, setShowWelcome] = useState(false)
  const [isFirstTime, setIsFirstTime] = useState(false)
  const [, setRetryCount] = useState(0)

  // Check first-time user status
  useEffect(() => {
    const checkFirstTime = isFirstTimeUser()
    const seenWelcome = hasSeenWelcome()
    
    setIsFirstTime(checkFirstTime)
    setShowWelcome(checkFirstTime && !seenWelcome)
  }, [])

  // Fetch presentations with automatic fallback to mock data
  const { 
    data: presentationsData, 
    isLoading, 
    error,
    refetch
  } = usePresentations({
    query: searchQuery,
    status: statusFilter === 'all' ? undefined : [statusFilter],
  })

  // Log backend connection status
  useEffect(() => {
    if (error) {
      console.log('API Error detected:', error.message)
    }
  }, [error])

  const { deletePresentation, isDeleting } = usePresentation()

  // Get presentations from API with enhanced analytics
  const presentations: Presentation[] = presentationsData?.data || []
  const dashboardStats = calculateEnhancedStats(presentations)

  const filteredPresentations = presentations
    .filter(p => statusFilter === 'all' || p.status === statusFilter)
    .filter(p => !searchQuery || 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title)
        case 'created':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'updated':
        default:
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      }
    })

  const handleDeletePresentation = async (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await deletePresentation(id)
        removeFromRecentPresentations(id)
        console.log('Presentation deleted successfully')
      } catch (error) {
        console.error('Failed to delete presentation:', error)
      }
    }
  }

  const handleDownload = async (presentation: Presentation) => {
    if (!presentation.downloadUrl) {
      console.warn('Download not available for presentation:', presentation.id)
      return
    }
    
    try {
      // In a real app, this would trigger a download
      const link = document.createElement('a')
      link.href = presentation.downloadUrl
      link.download = `${presentation.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pptx`
      link.click()
      console.log('Download started for:', presentation.title)
      
      // Update recent presentations
      addToRecentPresentations({
        id: presentation.id,
        title: presentation.title,
        updatedAt: presentation.updatedAt
      })
    } catch (error) {
      console.error('Download failed:', error)
    }
  }

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString))
  }

  const getStatusColor = (status: Presentation['status']) => {
    switch (status) {
      case 'completed':
        return 'text-green-700 bg-green-50 border-green-200'
      case 'processing':
        return 'text-blue-700 bg-blue-50 border-blue-200'
      case 'error':
        return 'text-red-700 bg-red-50 border-red-200'
      case 'draft':
      default:
        return 'text-gray-700 bg-gray-50 border-gray-200'
    }
  }

  const getStatusIcon = (status: Presentation['status']) => {
    switch (status) {
      case 'completed':
        return <StarIconSolid className="w-4 h-4" />
      case 'processing':
        return <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      case 'error':
        return <span className="w-4 h-4 text-center">!</span>
      case 'draft':
      default:
        return <DocumentDuplicateIcon className="w-4 h-4" />
    }
  }

  // Handle welcome screen
  const handleCloseWelcome = () => {
    markWelcomeAsSeen()
    setShowWelcome(false)
  }

  const handleStartTour = () => {
    console.log('Starting tour...')
    // Tour implementation would go here
    handleCloseWelcome()
  }

  const handleRetry = () => {
    setRetryCount(prev => prev + 1)
    refetch()
  }

  // Show welcome screen for first-time users
  if (showWelcome) {
    return (
      <WelcomeScreen 
        onClose={handleCloseWelcome}
        onStartTour={handleStartTour}
        showSkip={true}
      />
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading your presentations...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[60vh]">
        <EmptyState
          variant="error"
          title="Failed to load presentations"
          description="There was an error connecting to the server. This might be because the backend is not running or there's a network issue."
          onRetry={handleRetry}
        />
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">Manage your AI-generated presentations</p>
          </div>
          <Link to="/create" className="btn-primary inline-flex items-center cursor-pointer relative z-10">
            <PlusIcon className="w-4 h-4 mr-2" />
            New Presentation
          </Link>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
          <div className="card p-4 sm:p-6">
            <div className="flex items-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <PresentationChartBarIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="ml-3 sm:ml-4 min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Total Presentations</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{dashboardStats.totalPresentations}</p>
              </div>
            </div>
          </div>

          <div className="card p-4 sm:p-6">
            <div className="flex items-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <ClockIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="ml-3 sm:ml-4 min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">This Month</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{dashboardStats.thisMonth}</p>
              </div>
            </div>
          </div>

          <div className="card p-4 sm:p-6">
            <div className="flex items-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <CheckCircleIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="ml-3 sm:ml-4 min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Success Rate</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{dashboardStats.successRate}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" style={{ pointerEvents: 'auto' }}>
            <Link 
              to="/create" 
              className="flex items-center p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 cursor-pointer relative z-10"
              onClick={(e) => {
                console.log('Create link clicked!', e);
              }}
            >
              <PlusIcon className="w-6 h-6 text-blue-600 mr-3" />
              <div>
                <p className="font-medium text-gray-900">New Presentation</p>
                <p className="text-sm text-gray-500">From Excel/CSV data</p>
              </div>
            </Link>
            
            <Link to="/templates" className="flex items-center p-4 rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-all duration-200 cursor-pointer relative z-10">
              <DocumentDuplicateIcon className="w-6 h-6 text-green-600 mr-3" />
              <div>
                <p className="font-medium text-gray-900">Manage Templates</p>
                <p className="text-sm text-gray-500">PowerPoint templates</p>
              </div>
            </Link>
            
            <Link to="/data-sources" className="flex items-center p-4 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 cursor-pointer relative z-10">
              <CloudArrowUpIcon className="w-6 h-6 text-purple-600 mr-3" />
              <div>
                <p className="font-medium text-gray-900">Upload Data</p>
                <p className="text-sm text-gray-500">Excel, CSV files</p>
              </div>
            </Link>
            
            <Link to="/analytics" className="flex items-center p-4 rounded-lg border border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-all duration-200 cursor-pointer relative z-10">
              <PresentationChartBarIcon className="w-6 h-6 text-orange-600 mr-3" />
              <div>
                <p className="font-medium text-gray-900">View Analytics</p>
                <p className="text-sm text-gray-500">Usage insights</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Enhanced Filters & Controls */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-6 sm:mb-8">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            {/* Search */}
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search presentations, templates, or descriptions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-10 pr-4"
              />
            </div>

            {/* Advanced Filters */}
            <div className="flex gap-3">
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="input-field pr-10 appearance-none cursor-pointer min-w-[140px]"
                >
                  <option value="all">All Status</option>
                  <option value="completed">✅ Completed</option>
                  <option value="processing">🔄 Processing</option>
                  <option value="draft">📝 Draft</option>
                  <option value="error">❌ Error</option>
                </select>
                <FunnelIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>

              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input-field pr-10 appearance-none cursor-pointer min-w-[160px]"
                >
                  <option value="updated">📅 Recently Updated</option>
                  <option value="created">🆕 Recently Created</option>
                  <option value="title">🔤 Title (A-Z)</option>
                </select>
                <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {/* View Controls */}
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-600">
              {filteredPresentations.length} of {presentations.length} presentations
            </span>
            <div className="flex items-center space-x-2">
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
              </button>
              <button className="p-2 text-blue-600 hover:text-blue-700 transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Presentations Grid */}
      {filteredPresentations.length === 0 ? (
        <div className="min-h-[40vh]">
          {searchQuery || statusFilter !== 'all' ? (
            <EmptyState
              variant="search"
              searchQuery={searchQuery}
              title="No presentations found"
              description="No presentations match your current search or filter criteria."
            />
          ) : isFirstTime ? (
            <EmptyState
              variant="first-time"
              title="Welcome to PPT Generator!"
              description="Transform any content into stunning presentations with AI. Let's create your first one!"
              onStartTour={handleStartTour}
            />
          ) : (
            <EmptyState
              variant="getting-started"
              title="Ready to create amazing presentations?"
              description="Choose how you'd like to get started. Each method is designed to give you professional results in minutes."
              onStartTour={handleStartTour}
            />
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {filteredPresentations.map((presentation) => (
            <div key={presentation.id} className="card-elevated overflow-hidden group">
              {/* Thumbnail */}
              <div className="relative aspect-video bg-gray-100 overflow-hidden max-h-48">
                <img
                  src={presentation.thumbnailUrl}
                  alt={presentation.title}
                  className="w-full h-full max-h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement
                    target.src = `https://via.placeholder.com/300x200/f3f4f6/6b7280?text=${encodeURIComponent(presentation.title)}`
                  }}
                />

                {/* Status Badge */}
                <div className={clsx(
                  'absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-medium border flex items-center space-x-1',
                  getStatusColor(presentation.status)
                )}>
                  {getStatusIcon(presentation.status)}
                  <span className="capitalize">{presentation.status}</span>
                </div>

                {/* Progress Bar */}
                {presentation.status === 'processing' && presentation.progress !== undefined && (
                  <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50">
                    <div className="h-1 bg-gray-300">
                      <div 
                        className="h-full bg-blue-500 transition-all duration-300"
                        style={{ width: `${presentation.progress}%` }}
                      />
                    </div>
                    <div className="px-3 py-1 text-white text-xs">
                      Generating... {presentation.progress}%
                    </div>
                  </div>
                )}

                {/* Actions Overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="flex space-x-2">
                    <Link
                      to={`/presentation/${presentation.id}`}
                      className="p-2 bg-white rounded-full shadow-lg hover:shadow-xl transition-shadow"
                      title="Edit"
                    >
                      <EyeIcon className="w-4 h-4 text-gray-700" />
                    </Link>
                    
                    {presentation.status === 'completed' && presentation.downloadUrl && (
                      <button
                        onClick={() => handleDownload(presentation)}
                        className="p-2 bg-white rounded-full shadow-lg hover:shadow-xl transition-shadow"
                        title="Download"
                      >
                        <ArrowDownTrayIcon className="w-4 h-4 text-gray-700" />
                      </button>
                    )}
                    
                    <button
                      onClick={() => handleDeletePresentation(presentation.id, presentation.title)}
                      disabled={isDeleting}
                      className="p-2 bg-white rounded-full shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50"
                      title="Delete"
                    >
                      <TrashIcon className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 truncate flex-1">
                    {presentation.title}
                  </h3>
                  {presentation.slideCount && (
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full ml-2 flex-shrink-0">
                      {presentation.slideCount} slides
                    </span>
                  )}
                </div>

                {presentation.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {presentation.description}
                  </p>
                )}

                {/* Metadata */}
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center">
                      <ClockIcon className="w-3 h-3 mr-1" />
                      {formatDate(presentation.updatedAt)}
                    </span>
                    {presentation.metadata?.sourceType && (
                      <span className="capitalize">
                        {presentation.metadata.sourceType}
                      </span>
                    )}
                  </div>

                  {presentation.metadata?.generationSettings?.mode && (
                    <span className={clsx(
                      'px-2 py-1 rounded-full text-xs font-medium',
                      presentation.metadata.generationSettings.mode === 'expert' ? 'bg-purple-100 text-purple-700' :
                      presentation.metadata.generationSettings.mode === 'advanced' ? 'bg-blue-100 text-blue-700' :
                      'bg-green-100 text-green-700'
                    )}>
                      {presentation.metadata.generationSettings.mode}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Dashboard