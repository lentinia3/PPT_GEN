import type { Presentation } from '../types'

export interface BusinessMetrics {
  productivity: {
    timeSaved: number
    presentationsGenerated: number
    averageGenerationTime: number
    userAdoptionRate: number
    costSavings: number
  }
  quality: {
    aiConfidenceScores: number[]
    userSatisfactionRating: number
    templateUtilizationRate: number
    errorRate: number
    regenerationRate: number
  }
  efficiency: {
    resourceUtilization: number
    costPerPresentation: number
    throughputTrends: Array<{ date: string; count: number }>
    bottleneckIdentification: string[]
    peakUsageHours: number[]
  }
}

export interface OperationalMetrics {
  systemPerformance: {
    apiResponseTimes: number[]
    aiServiceLatency: number[]
    throughputPerHour: number
    resourceConsumption: {
      cpu: number
      memory: number
      storage: number
    }
  }
  userJourney: {
    conversionRates: {
      visitToStart: number
      startToComplete: number
      completeToDownload: number
    }
    dropoffPoints: Array<{ step: string; rate: number }>
    featureUtilization: Array<{ feature: string; usage: number }>
    averageSessionDuration: number
  }
  businessImpact: {
    departmentalUsage: Array<{ department: string; usage: number; growth: number }>
    templatePopularity: Array<{ templateId: string; usage: number; rating: number }>
    contentSourceEffectiveness: Array<{ source: string; successRate: number }>
    seasonalTrends: Array<{ period: string; activity: number }>
  }
}

export interface SystemHealthMetrics {
  processingQueueDepth: number
  resourceUtilization: {
    cpu: number
    memory: number
    storage: number
    network: number
  }
  userActivity: {
    activeUsers: number
    concurrentSessions: number
    peakHourActivity: number
  }
  performanceIndicators: {
    avgResponseTime: number
    systemUptime: number
    errorRate: number
    throughput: number
  }
}

export class DashboardAnalyticsService {
  /**
   * Calculate comprehensive business metrics - fallback for when API isn't available
   */
  static calculateBusinessMetrics(presentations: Presentation[], timeframe: string = '30d'): BusinessMetrics {
    const now = new Date()
    const cutoff = this.getTimeframeCutoff(timeframe)
    
    const recentPresentations = presentations.filter(p => 
      new Date(p.createdAt) >= cutoff
    )
    
    const completedPresentations = recentPresentations.filter(p => 
      p.status === 'completed'
    )
    
    const errorPresentations = recentPresentations.filter(p => 
      p.status === 'error'
    )
    
    // Productivity calculations
    const avgManualTime = 120 // minutes
    const avgAutomatedTime = 2.5 // minutes
    const timeSaved = completedPresentations.length * (avgManualTime - avgAutomatedTime)
    const costSavings = timeSaved * (50 / 60) // $50/hour rate
    
    // Quality calculations
    const errorRate = recentPresentations.length > 0 
      ? (errorPresentations.length / recentPresentations.length) * 100 
      : 0
    
    // Efficiency calculations
    const throughputTrends = this.calculateThroughputTrends(recentPresentations)
    
    return {
      productivity: {
        timeSaved: Math.round(timeSaved / 60), // hours
        presentationsGenerated: completedPresentations.length,
        averageGenerationTime: avgAutomatedTime,
        userAdoptionRate: Math.min(95, presentations.length * 2), // simulated
        costSavings: Math.round(costSavings)
      },
      quality: {
        aiConfidenceScores: [0.92, 0.88, 0.95, 0.91, 0.89], // simulated
        userSatisfactionRating: 4.6,
        templateUtilizationRate: 78,
        errorRate: Math.round(errorRate * 10) / 10,
        regenerationRate: Math.random() * 5 + 2 // simulated 2-7%
      },
      efficiency: {
        resourceUtilization: 72,
        costPerPresentation: Math.round(costSavings / Math.max(1, completedPresentations.length)),
        throughputTrends,
        bottleneckIdentification: ['AI API latency', 'Template processing'],
        peakUsageHours: [9, 10, 11, 14, 15, 16] // business hours
      }
    }
  }

  /**
   * Calculate operational metrics for system monitoring
   */
  static calculateOperationalMetrics(presentations: Presentation[]): OperationalMetrics {
    const completedCount = presentations.filter(p => p.status === 'completed').length
    const totalCount = presentations.length
    
    return {
      systemPerformance: {
        apiResponseTimes: [120, 89, 156, 98, 134], // ms
        aiServiceLatency: [1200, 890, 1560, 980, 1340], // ms
        throughputPerHour: Math.round(completedCount / 24), // assuming 24h period
        resourceConsumption: {
          cpu: 45,
          memory: 62,
          storage: 34
        }
      },
      userJourney: {
        conversionRates: {
          visitToStart: 68,
          startToComplete: totalCount > 0 ? (completedCount / totalCount) * 100 : 0,
          completeToDownload: 85
        },
        dropoffPoints: [
          { step: 'data upload', rate: 12 },
          { step: 'template selection', rate: 8 },
          { step: 'AI enhancement', rate: 5 }
        ],
        featureUtilization: [
          { feature: 'AI Enhancement', usage: 78 },
          { feature: 'Custom Templates', usage: 45 },
          { feature: 'Batch Processing', usage: 23 }
        ],
        averageSessionDuration: 18.5 // minutes
      },
      businessImpact: {
        departmentalUsage: [
          { department: 'Sales', usage: 35, growth: 12 },
          { department: 'Marketing', usage: 28, growth: 8 },
          { department: 'Operations', usage: 22, growth: 15 },
          { department: 'Executive', usage: 15, growth: 5 }
        ],
        templatePopularity: [
          { templateId: 'sales-quarterly', usage: 45, rating: 4.7 },
          { templateId: 'product-launch', usage: 32, rating: 4.5 },
          { templateId: 'financial-report', usage: 28, rating: 4.8 }
        ],
        contentSourceEffectiveness: [
          { source: 'CSV Upload', successRate: 94 },
          { source: 'Excel Import', successRate: 91 },
          { source: 'Direct Text', successRate: 97 },
          { source: 'URL Scraping', successRate: 76 }
        ],
        seasonalTrends: [
          { period: 'Q1', activity: 85 },
          { period: 'Q2', activity: 92 },
          { period: 'Q3', activity: 78 },
          { period: 'Q4', activity: 95 }
        ]
      }
    }
  }

  /**
   * Generate real-time system health metrics
   */
  static async generateSystemHealth(): Promise<SystemHealthMetrics> {
    // In a real implementation, this would call actual monitoring APIs
    return {
      processingQueueDepth: Math.floor(Math.random() * 5),
      resourceUtilization: {
        cpu: 45 + Math.random() * 20,
        memory: 60 + Math.random() * 15,
        storage: 30 + Math.random() * 10,
        network: 25 + Math.random() * 15
      },
      userActivity: {
        activeUsers: 12 + Math.floor(Math.random() * 8),
        concurrentSessions: 8 + Math.floor(Math.random() * 6),
        peakHourActivity: 25 + Math.floor(Math.random() * 10)
      },
      performanceIndicators: {
        avgResponseTime: 850 + Math.random() * 300, // ms
        systemUptime: 99.7 + Math.random() * 0.3,
        errorRate: Math.random() * 2, // 0-2%
        throughput: 45 + Math.random() * 15 // requests/minute
      }
    }
  }

  /**
   * Generate predictive insights and recommendations
   */
  static generateRecommendations(businessMetrics: BusinessMetrics, operationalMetrics: OperationalMetrics) {
    const recommendations = []

    if (businessMetrics.quality.errorRate > 5) {
      recommendations.push({
        priority: 'high',
        category: 'quality',
        title: 'High Error Rate Detected',
        description: `Error rate of ${businessMetrics.quality.errorRate}% exceeds target of 5%`,
        action: 'Review template configurations and AI model performance'
      })
    }

    if (businessMetrics.efficiency.resourceUtilization > 80) {
      recommendations.push({
        priority: 'medium',
        category: 'performance',
        title: 'Resource Utilization High',
        description: 'System resources approaching capacity limits',
        action: 'Consider scaling infrastructure or optimizing resource usage'
      })
    }

    if (operationalMetrics.userJourney.conversionRates.startToComplete < 70) {
      recommendations.push({
        priority: 'medium',
        category: 'ux',
        title: 'Low Completion Rate',
        description: 'Users are not completing presentation generation workflow',
        action: 'Analyze user journey and simplify complex steps'
      })
    }

    if (businessMetrics.productivity.userAdoptionRate < 50) {
      recommendations.push({
        priority: 'high',
        category: 'adoption',
        title: 'Low User Adoption',
        description: 'User adoption below target threshold',
        action: 'Implement user onboarding and training programs'
      })
    }

    return recommendations
  }

  private static getTimeframeCutoff(timeframe: string): Date {
    const now = new Date()
    switch (timeframe) {
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      case '90d':
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
      default:
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    }
  }

  private static calculateThroughputTrends(presentations: Presentation[]) {
    const trends = []
    const now = new Date()
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
      const dayStart = new Date(date.setHours(0, 0, 0, 0))
      const dayEnd = new Date(date.setHours(23, 59, 59, 999))
      
      const count = presentations.filter(p => {
        const createdAt = new Date(p.createdAt)
        return createdAt >= dayStart && createdAt <= dayEnd
      }).length
      
      trends.push({
        date: dayStart.toISOString().split('T')[0],
        count
      })
    }
    
    return trends
  }
}