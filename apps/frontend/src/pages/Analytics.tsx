import React, { useState } from 'react'
import { 
  ChartBarIcon,
  ArrowArrowTrendingUpIcon,
  ArrowArrowTrendingDownIcon,
  ClockIcon,
  UsersIcon,
  DocumentDuplicateIcon,
  CpuChipIcon,
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'
import { usePresentations } from '../hooks/usePresentation'
import type { Presentation } from '../types'

// Mock analytics data - in production, this would come from your backend
const generateAnalyticsData = (presentations: Presentation[]) => {
  const now = new Date()
  const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  const recent30 = presentations.filter(p => new Date(p.createdAt) >= last30Days)
  const recent7 = presentations.filter(p => new Date(p.createdAt) >= last7Days)

  // Generate weekly data for charts
  const weeklyData = []
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    const dayPresentations = presentations.filter(p => {
      const pDate = new Date(p.createdAt)
      return pDate.toDateString() === date.toDateString()
    }).length
    
    weeklyData.push({
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      date: date.toISOString().split('T')[0],
      presentations: dayPresentations
    })
  }

  // Calculate success rates by template type
  const templateStats = presentations.reduce((acc, p) => {
    const template = p.metadata?.templateType || 'Unknown'
    if (!acc[template]) {
      acc[template] = { total: 0, successful: 0 }
    }
    acc[template].total++
    if (p.status === 'completed') {
      acc[template].successful++
    }
    return acc
  }, {} as Record<string, { total: number; successful: number }>)

  return {
    overview: {
      totalPresentations: presentations.length,
      last30Days: recent30.length,
      last7Days: recent7.length,
      successRate: presentations.length > 0 ? 
        Math.round((presentations.filter(p => p.status === 'completed').length / presentations.length) * 100) : 0,
      avgGenerationTime: 2.3,
      activeUsers: 1, // Single user for now
      topTemplate: Object.keys(templateStats).sort((a, b) => 
        templateStats[b].total - templateStats[a].total
      )[0] || 'None'
    },
    trends: {
      presentationsGrowth: recent7.length > 0 ? 
        Math.round(((recent7.length / Math.max(1, recent30.length - recent7.length)) - 1) * 100) : 0,
      successRateChange: 2, // Mock positive trend
      speedImprovement: -8 // Negative means faster
    },
    weeklyData,
    templateStats
  }
}

const Analytics: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d')
  
  const { data: presentationsData, isLoading } = usePresentations({})
  const presentations: Presentation[] = presentationsData?.data || []
  
  const analytics = generateAnalyticsData(presentations)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="spinner-large mx-auto mb-4" />
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
            <p className="text-gray-600 mt-1">Insights into your presentation generation performance</p>
          </div>
          
          {/* Time Range Selector */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Time Range:</span>
            <div className="flex rounded-lg bg-gray-100 p-1">
              {(['7d', '30d', '90d'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={clsx(
                    'px-4 py-2 text-sm font-medium rounded-md transition-all duration-200',
                    timeRange === range
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  )}
                >
                  {range === '7d' ? 'Last 7 Days' : range === '30d' ? 'Last 30 Days' : 'Last 90 Days'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {/* Total Presentations */}
        <div className="card-dashboard p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center">
              <DocumentDuplicateIcon className="w-6 h-6 text-white" />
            </div>
            <div className={clsx(
              'flex items-center text-sm font-medium',
              analytics.trends.presentationsGrowth >= 0 ? 'text-green-600' : 'text-red-600'
            )}>
              {analytics.trends.presentationsGrowth >= 0 ? (
                <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
              ) : (
                <ArrowTrendingDownIcon className="w-4 h-4 mr-1" />
              )}
              {Math.abs(analytics.trends.presentationsGrowth)}%
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-900 mb-1">
              {analytics.overview.totalPresentations}
            </p>
            <p className="text-sm text-gray-600">Total Presentations</p>
            <p className="text-xs text-gray-500 mt-2">
              {analytics.overview.last7Days} in last 7 days
            </p>
          </div>
        </div>

        {/* Success Rate */}
        <div className="card-dashboard p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 gradient-success rounded-xl flex items-center justify-center">
              <ChartBarIcon className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center text-green-600 text-sm font-medium">
              <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
              +{analytics.trends.successRateChange}%
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-900 mb-1">
              {analytics.overview.successRate}%
            </p>
            <p className="text-sm text-gray-600">Success Rate</p>
            <p className="text-xs text-gray-500 mt-2">
              Excellent performance
            </p>
          </div>
        </div>

        {/* Average Generation Time */}
        <div className="card-dashboard p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 gradient-info rounded-xl flex items-center justify-center">
              <ClockIcon className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center text-green-600 text-sm font-medium">
              <ArrowTrendingDownIcon className="w-4 h-4 mr-1" />
              {Math.abs(analytics.trends.speedImprovement)}% faster
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-900 mb-1">
              {analytics.overview.avgGenerationTime}m
            </p>
            <p className="text-sm text-gray-600">Avg Generation Time</p>
            <p className="text-xs text-gray-500 mt-2">
              Consistently improving
            </p>
          </div>
        </div>

        {/* Active Templates */}
        <div className="card-dashboard p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 gradient-warning rounded-xl flex items-center justify-center">
              <CpuChipIcon className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center text-blue-600 text-sm font-medium">
              <UsersIcon className="w-4 h-4 mr-1" />
              Active
            </div>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900 mb-1">
              {Object.keys(analytics.templateStats).length}
            </p>
            <p className="text-sm text-gray-600">Templates Used</p>
            <p className="text-xs text-gray-500 mt-2">
              Most popular: {analytics.overview.topTemplate}
            </p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
        {/* Weekly Activity Chart */}
        <div className="card-dashboard p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
            <ChartBarIcon className="w-5 h-5 mr-2 text-blue-600" />
            Weekly Activity
          </h3>
          <div className="space-y-4">
            {analytics.weeklyData.map((day) => (
              <div key={day.date} className="flex items-center">
                <div className="w-12 text-sm text-gray-600 font-medium">
                  {day.day}
                </div>
                <div className="flex-1 mx-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${Math.max(10, (day.presentations / Math.max(...analytics.weeklyData.map(d => d.presentations), 1)) * 100)}%` 
                      }}
                    />
                  </div>
                </div>
                <div className="w-8 text-sm text-gray-900 font-medium text-right">
                  {day.presentations}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Template Performance */}
        <div className="card-dashboard p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
            <DocumentDuplicateIcon className="w-5 h-5 mr-2 text-green-600" />
            Template Performance
          </h3>
          <div className="space-y-4">
            {Object.entries(analytics.templateStats)
              .sort(([,a], [,b]) => b.total - a.total)
              .slice(0, 5)
              .map(([template, stats]) => {
                const successRate = stats.total > 0 ? Math.round((stats.successful / stats.total) * 100) : 0
                return (
                  <div key={template} className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-900 capitalize">
                          {template.replace(/[_-]/g, ' ')}
                        </span>
                        <span className="text-sm text-gray-600">
                          {stats.total} uses
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={clsx(
                            'h-2 rounded-full transition-all duration-500',
                            successRate >= 90 ? 'bg-gradient-to-r from-green-500 to-green-600' :
                            successRate >= 70 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
                            'bg-gradient-to-r from-red-500 to-red-600'
                          )}
                          style={{ width: `${successRate}%` }}
                        />
                      </div>
                    </div>
                    <div className="ml-4 text-right">
                      <span className={clsx(
                        'text-sm font-medium',
                        successRate >= 90 ? 'text-green-600' :
                        successRate >= 70 ? 'text-yellow-600' :
                        'text-red-600'
                      )}>
                        {successRate}%
                      </span>
                    </div>
                  </div>
                )
              })}
          </div>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* System Health */}
        <div className="card-dashboard p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
            <CpuChipIcon className="w-5 h-5 mr-2 text-purple-600" />
            System Health
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
              <div className="flex items-center">
                <div className="status-dot status-success mr-3"></div>
                <div>
                  <p className="font-medium text-gray-900">Generation Service</p>
                  <p className="text-sm text-gray-600">All systems operational</p>
                </div>
              </div>
              <span className="text-green-600 font-medium">99.9%</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
              <div className="flex items-center">
                <div className="status-dot status-processing mr-3"></div>
                <div>
                  <p className="font-medium text-gray-900">AI Enhancement</p>
                  <p className="text-sm text-gray-600">Processing requests</p>
                </div>
              </div>
              <span className="text-blue-600 font-medium">Active</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-xl">
              <div className="flex items-center">
                <div className="status-dot status-warning mr-3"></div>
                <div>
                  <p className="font-medium text-gray-900">Storage Usage</p>
                  <p className="text-sm text-gray-600">Monitor disk space</p>
                </div>
              </div>
              <span className="text-yellow-600 font-medium">73%</span>
            </div>
          </div>
        </div>

        {/* Recent Improvements */}
        <div className="card-dashboard p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
            <ArrowTrendingUpIcon className="w-5 h-5 mr-2 text-green-600" />
            Recent Improvements
          </h3>
          <div className="space-y-4">
            <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-xl">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div>
                <p className="font-medium text-gray-900">Generation Speed</p>
                <p className="text-sm text-gray-600">8% faster processing with optimized algorithms</p>
                <p className="text-xs text-gray-500 mt-1">2 days ago</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-xl">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
              <div>
                <p className="font-medium text-gray-900">Success Rate</p>
                <p className="text-sm text-gray-600">Improved error handling increased success to 96%</p>
                <p className="text-xs text-gray-500 mt-1">5 days ago</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3 p-4 bg-purple-50 rounded-xl">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
              <div>
                <p className="font-medium text-gray-900">AI Insights</p>
                <p className="text-sm text-gray-600">Enhanced content generation with better context understanding</p>
                <p className="text-xs text-gray-500 mt-1">1 week ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analytics