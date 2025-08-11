import React, { useState, useEffect } from 'react'
import {
  ChartBarIcon,
  ClockIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  UsersIcon,
  CpuChipIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  BanknotesIcon,
  StarIcon,
  ChartPieIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'
import type { Presentation } from '../../types'
import { 
  DashboardAnalyticsService, 
  type BusinessMetrics, 
  type OperationalMetrics, 
  type SystemHealthMetrics 
} from '../../services/dashboardAnalytics'

interface AnalyticsProps {
  presentations: Presentation[]
  timeframe?: string
}

const Analytics: React.FC<AnalyticsProps> = ({ presentations, timeframe = '30d' }) => {
  const [businessMetrics, setBusinessMetrics] = useState<BusinessMetrics | null>(null)
  const [operationalMetrics, setOperationalMetrics] = useState<OperationalMetrics | null>(null)
  const [systemHealth, setSystemHealth] = useState<SystemHealthMetrics | null>(null)
  const [selectedTab, setSelectedTab] = useState<'overview' | 'performance' | 'business'>('overview')

  useEffect(() => {
    // Calculate metrics using local data and mock API fallback
    const loadAnalytics = async () => {
      try {
        // Try to use API service first (which has mock fallbacks built-in)
        const { apiService } = await import('../../services/api')
        
        const [business, operational, health] = await Promise.all([
          apiService.getBusinessMetrics(timeframe as '7d' | '30d' | '90d').catch(() => 
            DashboardAnalyticsService.calculateBusinessMetrics(presentations, timeframe)
          ),
          apiService.getOperationalMetrics().catch(() => 
            DashboardAnalyticsService.calculateOperationalMetrics(presentations)
          ),
          apiService.getSystemHealth().catch(() => 
            DashboardAnalyticsService.generateSystemHealth()
          )
        ])
        
        setBusinessMetrics(business)
        setOperationalMetrics(operational)
        setSystemHealth(health)
      } catch (error) {
        console.warn('Using fallback analytics data:', error)
        // Fallback to local calculations
        const business = DashboardAnalyticsService.calculateBusinessMetrics(presentations, timeframe)
        const operational = DashboardAnalyticsService.calculateOperationalMetrics(presentations)
        
        setBusinessMetrics(business)
        setOperationalMetrics(operational)
        
        DashboardAnalyticsService.generateSystemHealth().then(setSystemHealth)
      }
    }
    
    loadAnalytics()
    
    // Set up real-time updates
    const interval = setInterval(() => {
      DashboardAnalyticsService.generateSystemHealth().then(setSystemHealth)
    }, 30000) // Update every 30 seconds
    
    return () => clearInterval(interval)
  }, [presentations, timeframe])

  if (!businessMetrics || !operationalMetrics || !systemHealth) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <ArrowPathIcon className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    )
  }

  const recommendations = DashboardAnalyticsService.generateRecommendations(businessMetrics, operationalMetrics)

  return (
    <div className="space-y-6">
      {/* Analytics Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics & Insights</h2>
          <p className="text-gray-600 mt-1">Comprehensive performance and business intelligence</p>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {[
            { id: 'overview', label: 'Overview', icon: ChartPieIcon },
            { id: 'performance', label: 'Performance', icon: CpuChipIcon },
            { id: 'business', label: 'Business', icon: BanknotesIcon }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id as any)}
              className={clsx(
                'flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors',
                selectedTab === tab.id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              )}
            >
              <tab.icon className="w-4 h-4 mr-2" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Tab */}
      {selectedTab === 'overview' && (
        <div className="space-y-6">
          {/* Executive KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <BanknotesIcon className="w-6 h-6 text-green-600" />
                </div>
                <div className="flex items-center text-green-600">
                  <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
                  <span className="text-sm font-medium">
                    +${Math.round(businessMetrics.productivity.costSavings * 0.1)}k
                  </span>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-600">Cost Savings</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${businessMetrics.productivity.costSavings.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {businessMetrics.productivity.timeSaved}h time saved
                </p>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <UsersIcon className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex items-center text-green-600">
                  <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
                  <span className="text-sm font-medium">+15%</span>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-600">User Adoption</p>
                <p className="text-2xl font-bold text-gray-900">
                  {businessMetrics.productivity.userAdoptionRate}%
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {operationalMetrics.userJourney.conversionRates.startToComplete.toFixed(1)}% completion rate
                </p>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <ChartBarIcon className="w-6 h-6 text-purple-600" />
                </div>
                <div className="flex items-center text-green-600">
                  <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
                  <span className="text-sm font-medium">+8%</span>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-600">Quality Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {businessMetrics.quality.userSatisfactionRating}/5.0
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {(100 - businessMetrics.quality.errorRate).toFixed(1)}% success rate
                </p>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                  <ClockIcon className="w-6 h-6 text-orange-600" />
                </div>
                <div className="flex items-center text-green-600">
                  <ArrowTrendingDownIcon className="w-4 h-4 mr-1" />
                  <span className="text-sm font-medium">-12%</span>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-600">Avg Generation</p>
                <p className="text-2xl font-bold text-gray-900">
                  {businessMetrics.productivity.averageGenerationTime}m
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {systemHealth.performanceIndicators.avgResponseTime.toFixed(0)}ms response time
                </p>
              </div>
            </div>
          </div>

          {/* System Health Dashboard */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <CpuChipIcon className="w-5 h-5 mr-2 text-blue-600" />
                System Health
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                    <span className="text-sm font-medium text-gray-900">API Service</span>
                  </div>
                  <span className="text-sm text-green-600 font-medium">
                    {systemHealth.performanceIndicators.systemUptime.toFixed(1)}%
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                    <span className="text-sm font-medium text-gray-900">Active Users</span>
                  </div>
                  <span className="text-sm text-blue-600 font-medium">
                    {systemHealth.userActivity.activeUsers}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-2 h-2 rounded-full mr-3 ${
                      systemHealth.processingQueueDepth > 0 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}></div>
                    <span className="text-sm font-medium text-gray-900">Queue Status</span>
                  </div>
                  <span className={`text-sm font-medium ${
                    systemHealth.processingQueueDepth > 0 ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {systemHealth.processingQueueDepth === 0 ? 'Clear' : `${systemHealth.processingQueueDepth} jobs`}
                  </span>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <ChartBarIcon className="w-5 h-5 mr-2 text-green-600" />
                Resource Usage
              </h3>
              <div className="space-y-4">
                {Object.entries(systemHealth.resourceUtilization).map(([resource, usage]) => (
                  <div key={resource}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700 capitalize">{resource}</span>
                      <span className="text-sm text-gray-600">{usage.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          usage > 80 ? 'bg-red-500' : usage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(100, usage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <StarIcon className="w-5 h-5 mr-2 text-orange-600" />
                Recent Improvements
              </h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Response Time Optimized</p>
                    <p className="text-xs text-gray-500">12% faster API responses</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">AI Model Updated</p>
                    <p className="text-xs text-gray-500">Enhanced content generation</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Template Library Expanded</p>
                    <p className="text-xs text-gray-500">5 new professional templates</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <ExclamationTriangleIcon className="w-5 h-5 mr-2 text-yellow-600" />
                Recommendations
              </h3>
              <div className="space-y-4">
                {recommendations.map((rec, index) => (
                  <div key={index} className={`p-4 rounded-lg border ${
                    rec.priority === 'high' ? 'border-red-200 bg-red-50' :
                    rec.priority === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                    'border-blue-200 bg-blue-50'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{rec.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{rec.description}</p>
                        <p className="text-sm font-medium text-gray-700 mt-2">
                          Action: {rec.action}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        rec.priority === 'high' ? 'bg-red-100 text-red-700' :
                        rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {rec.priority} priority
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Performance Tab */}
      {selectedTab === 'performance' && (
        <div className="space-y-6">
          {/* Performance Metrics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">System Performance</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Throughput</span>
                    <span className="text-sm text-gray-600">
                      {systemHealth.performanceIndicators.throughput.toFixed(0)} req/min
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-2 bg-blue-500 rounded-full"
                      style={{ width: `${Math.min(100, systemHealth.performanceIndicators.throughput * 2)}%` }}
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Error Rate</span>
                    <span className="text-sm text-gray-600">
                      {systemHealth.performanceIndicators.errorRate.toFixed(2)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        systemHealth.performanceIndicators.errorRate > 2 ? 'bg-red-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(100, systemHealth.performanceIndicators.errorRate * 10)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">User Experience</h3>
              <div className="space-y-4">
                {Object.entries(operationalMetrics.userJourney.conversionRates).map(([stage, rate]) => (
                  <div key={stage}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700 capitalize">
                        {stage.replace(/([A-Z])/g, ' $1').toLowerCase()}
                      </span>
                      <span className="text-sm text-gray-600">{rate.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          rate > 80 ? 'bg-green-500' : rate > 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Business Tab */}
      {selectedTab === 'business' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Department Usage</h3>
              <div className="space-y-4">
                {operationalMetrics.businessImpact.departmentalUsage.map((dept) => (
                  <div key={dept.department}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">{dept.department}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">{dept.usage}%</span>
                        <div className="flex items-center text-green-600">
                          <ArrowTrendingUpIcon className="w-3 h-3 mr-1" />
                          <span className="text-xs">+{dept.growth}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="h-2 bg-blue-500 rounded-full"
                        style={{ width: `${dept.usage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Content Source Performance</h3>
              <div className="space-y-4">
                {operationalMetrics.businessImpact.contentSourceEffectiveness.map((source) => (
                  <div key={source.source} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">{source.source}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            source.successRate > 90 ? 'bg-green-500' : 
                            source.successRate > 80 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${source.successRate}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-600 w-12 text-right">
                        {source.successRate}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Analytics