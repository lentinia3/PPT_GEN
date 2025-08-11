"""
Analytics Schemas

Pydantic models for analytics API requests and responses.
"""

from enum import Enum
from datetime import date
from typing import List, Dict, Optional, Any
from pydantic import BaseModel, Field


class AnalyticsTimeframe(str, Enum):
    """Time frame options for analytics queries"""
    SEVEN_DAYS = "7d"
    THIRTY_DAYS = "30d"
    NINETY_DAYS = "90d"


class ProductivityMetrics(BaseModel):
    """Productivity-related business metrics"""
    time_saved: int = Field(description="Total hours saved through automation")
    presentations_generated: int = Field(description="Number of presentations generated")
    average_generation_time: float = Field(description="Average time to generate in minutes")
    user_adoption_rate: float = Field(description="Percentage of user adoption", ge=0, le=100)
    cost_savings: int = Field(description="Total cost savings in dollars")


class QualityMetrics(BaseModel):
    """Quality-related business metrics"""
    ai_confidence_scores: List[float] = Field(description="AI model confidence scores")
    user_satisfaction_rating: float = Field(description="User satisfaction rating out of 5", ge=0, le=5)
    template_utilization_rate: float = Field(description="Percentage of templates being used", ge=0, le=100)
    error_rate: float = Field(description="Percentage of failed generations", ge=0, le=100)
    regeneration_rate: float = Field(description="Percentage of presentations regenerated", ge=0, le=100)


class ThroughputTrend(BaseModel):
    """Daily throughput data point"""
    date: str = Field(description="Date in ISO format")
    count: int = Field(description="Number of presentations generated")


class EfficiencyMetrics(BaseModel):
    """Efficiency-related business metrics"""
    resource_utilization: float = Field(description="Overall resource utilization percentage", ge=0, le=100)
    cost_per_presentation: int = Field(description="Average cost per presentation in dollars")
    throughput_trends: List[ThroughputTrend] = Field(description="Daily throughput trends")
    bottleneck_identification: List[str] = Field(description="Identified system bottlenecks")
    peak_usage_hours: List[int] = Field(description="Hours of peak system usage (0-23)")


class BusinessMetricsResponse(BaseModel):
    """Complete business metrics response"""
    productivity: ProductivityMetrics
    quality: QualityMetrics
    efficiency: EfficiencyMetrics


class ResourceConsumption(BaseModel):
    """System resource consumption metrics"""
    cpu: float = Field(description="CPU utilization percentage", ge=0, le=100)
    memory: float = Field(description="Memory utilization percentage", ge=0, le=100)
    storage: float = Field(description="Storage utilization percentage", ge=0, le=100)


class SystemPerformanceMetrics(BaseModel):
    """System performance indicators"""
    api_response_times: List[float] = Field(description="Recent API response times in ms")
    ai_service_latency: List[float] = Field(description="AI service response times in ms")
    throughput_per_hour: int = Field(description="Average presentations processed per hour")
    resource_consumption: ResourceConsumption


class ConversionRates(BaseModel):
    """User journey conversion rates"""
    visit_to_start: float = Field(description="Percentage who start after visiting", ge=0, le=100)
    start_to_complete: float = Field(description="Percentage who complete after starting", ge=0, le=100)
    complete_to_download: float = Field(description="Percentage who download after completing", ge=0, le=100)


class DropoffPoint(BaseModel):
    """User journey dropoff point"""
    step: str = Field(description="Step name where users drop off")
    rate: float = Field(description="Dropoff rate percentage", ge=0, le=100)


class FeatureUtilization(BaseModel):
    """Feature usage metrics"""
    feature: str = Field(description="Feature name")
    usage: float = Field(description="Usage percentage", ge=0, le=100)


class UserJourneyMetrics(BaseModel):
    """User experience and journey metrics"""
    conversion_rates: ConversionRates
    dropoff_points: List[DropoffPoint]
    feature_utilization: List[FeatureUtilization]
    average_session_duration: float = Field(description="Average session duration in minutes")


class DepartmentUsage(BaseModel):
    """Department-specific usage metrics"""
    department: str = Field(description="Department name")
    usage: float = Field(description="Usage percentage", ge=0, le=100)
    growth: float = Field(description="Growth rate percentage")


class TemplatePopularity(BaseModel):
    """Template popularity metrics"""
    template_id: str = Field(description="Template identifier")
    usage: int = Field(description="Number of times used")
    rating: float = Field(description="User rating out of 5", ge=0, le=5)


class ContentSourceEffectiveness(BaseModel):
    """Content source performance metrics"""
    source: str = Field(description="Content source type")
    success_rate: float = Field(description="Success rate percentage", ge=0, le=100)


class SeasonalTrend(BaseModel):
    """Seasonal usage trend data"""
    period: str = Field(description="Time period (e.g., Q1, Q2)")
    activity: int = Field(description="Activity level")


class BusinessImpactMetrics(BaseModel):
    """Business impact and usage patterns"""
    departmental_usage: List[DepartmentUsage]
    template_popularity: List[TemplatePopularity]
    content_source_effectiveness: List[ContentSourceEffectiveness]
    seasonal_trends: List[SeasonalTrend]


class OperationalMetricsResponse(BaseModel):
    """Complete operational metrics response"""
    system_performance: SystemPerformanceMetrics
    user_journey: UserJourneyMetrics
    business_impact: BusinessImpactMetrics


class ResourceUtilization(BaseModel):
    """Real-time resource utilization"""
    cpu: float = Field(description="CPU usage percentage", ge=0, le=100)
    memory: float = Field(description="Memory usage percentage", ge=0, le=100)
    storage: float = Field(description="Storage usage percentage", ge=0, le=100)
    network: float = Field(description="Network usage percentage", ge=0, le=100)


class UserActivity(BaseModel):
    """Current user activity metrics"""
    active_users: int = Field(description="Number of currently active users")
    concurrent_sessions: int = Field(description="Number of concurrent sessions")
    peak_hour_activity: int = Field(description="Peak hour user count")


class PerformanceIndicators(BaseModel):
    """Real-time performance indicators"""
    avg_response_time: float = Field(description="Average response time in milliseconds")
    system_uptime: float = Field(description="System uptime percentage", ge=0, le=100)
    error_rate: float = Field(description="Current error rate percentage", ge=0, le=100)
    throughput: float = Field(description="Current throughput in requests per minute")


class SystemHealthResponse(BaseModel):
    """Real-time system health metrics"""
    processing_queue_depth: int = Field(description="Number of jobs in processing queue")
    resource_utilization: ResourceUtilization
    user_activity: UserActivity
    performance_indicators: PerformanceIndicators


class RecommendationResponse(BaseModel):
    """Intelligent system recommendation"""
    priority: str = Field(description="Recommendation priority (low, medium, high)")
    category: str = Field(description="Recommendation category")
    title: str = Field(description="Recommendation title")
    description: str = Field(description="Detailed description")
    action: str = Field(description="Recommended action")


class UsageTrendPoint(BaseModel):
    """Usage trend data point"""
    date: str = Field(description="Date in ISO format")
    count: int = Field(description="Usage count for that date")


class UsageTrendsResponse(BaseModel):
    """Usage trends over time"""
    trends: List[UsageTrendPoint]
    total_period: int = Field(description="Total usage for the entire period")