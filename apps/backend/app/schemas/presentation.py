"""
Pydantic schemas for PowerPoint Generator API

Data validation and serialization schemas for presentations,
templates, generation jobs, and API request/response models.
"""

from datetime import datetime
from typing import Optional, Dict, Any, List, Union
from pydantic import BaseModel, Field, ConfigDict, validator
from enum import Enum

from app.models.presentation import GenerationStatus, TemplateType, ChartType


# Base schemas
class BaseSchema(BaseModel):
    """Base schema with common configuration"""
    model_config = ConfigDict(
        from_attributes=True,
        validate_assignment=True,
        use_enum_values=True
    )


# Enums for API
class GenerationStatusEnum(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class TemplateTypeEnum(str, Enum):
    SALES = "sales"
    MARKETING = "marketing"
    FINANCIAL = "financial"
    EXECUTIVE = "executive"
    CUSTOM = "custom"


class ChartTypeEnum(str, Enum):
    BAR = "bar"
    LINE = "line"
    PIE = "pie"
    SCATTER = "scatter"
    HEATMAP = "heatmap"
    COMBO = "combo"
    TABLE = "table"


# Template schemas
class SlideMapping(BaseModel):
    """Slide mapping configuration"""
    slide_layout: int = Field(..., description="PowerPoint slide layout index")
    text_mappings: Dict[str, str] = Field(
        default_factory=dict,
        description="Map placeholder names to data columns"
    )
    chart_mappings: Dict[str, Dict[str, Any]] = Field(
        default_factory=dict,
        description="Chart configuration mappings"
    )
    image_mappings: Dict[str, str] = Field(
        default_factory=dict,
        description="Image placeholder mappings"
    )
    table_mappings: Dict[str, List[str]] = Field(
        default_factory=dict,
        description="Table data column mappings"
    )


class TemplateCreate(BaseSchema):
    """Schema for creating presentation templates"""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=1000)
    template_type: TemplateTypeEnum = Field(default=TemplateTypeEnum.CUSTOM)
    slide_mappings: List[SlideMapping] = Field(..., min_items=1)
    brand_colors: Optional[Dict[str, str]] = Field(default_factory=dict)
    font_settings: Optional[Dict[str, Any]] = Field(default_factory=dict)
    layout_options: Optional[Dict[str, Any]] = Field(default_factory=dict)


class TemplateUpdate(BaseSchema):
    """Schema for updating presentation templates"""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=1000)
    template_type: Optional[TemplateTypeEnum] = None
    slide_mappings: Optional[List[SlideMapping]] = None
    brand_colors: Optional[Dict[str, str]] = None
    font_settings: Optional[Dict[str, Any]] = None
    layout_options: Optional[Dict[str, Any]] = None
    is_active: Optional[bool] = None


class TemplateResponse(BaseSchema):
    """Schema for template responses"""
    id: str
    name: str
    description: Optional[str]
    template_type: TemplateTypeEnum
    slide_mappings: List[SlideMapping]
    brand_colors: Optional[Dict[str, str]]
    font_settings: Optional[Dict[str, Any]]
    layout_options: Optional[Dict[str, Any]]
    is_active: bool
    is_default: bool
    usage_count: int
    created_at: datetime
    updated_at: datetime
    last_used_at: Optional[datetime]


# Chart schemas
class ChartConfig(BaseModel):
    """Chart configuration schema"""
    chart_type: ChartTypeEnum = Field(..., description="Type of chart to generate")
    data_columns: List[str] = Field(..., min_items=1, description="Data columns to visualize")
    title: Optional[str] = Field(None, description="Chart title (AI-generated if not provided)")
    context: Optional[str] = Field(None, description="Context for AI chart enhancement")
    position: Optional[Dict[str, float]] = Field(
        None, description="Chart position (left, top, width, height in inches)"
    )
    styling: Optional[Dict[str, Any]] = Field(None, description="Chart styling options")
    highlight_point: Optional[Union[int, str]] = Field(
        None, description="Data point to highlight"
    )


class ChartResponse(BaseSchema):
    """Schema for chart responses"""
    id: str
    presentation_id: str
    title: str
    chart_type: ChartTypeEnum
    slide_index: int
    file_path: str
    data_columns: List[str]
    chart_config: Dict[str, Any]
    ai_recommended: bool
    ai_rationale: Optional[str]
    generation_time: Optional[float]
    created_at: datetime


# Presentation schemas
class PresentationCreate(BaseSchema):
    """Schema for creating presentations"""
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=1000)
    template_id: str = Field(..., description="Template ID to use for generation")
    data_source: Optional[str] = Field(None, description="Path to data source file")
    custom_data: Optional[Dict[str, Any]] = Field(
        None, description="Custom data for single presentation"
    )


class PresentationFromPrompt(BaseSchema):
    """Schema for conversational presentation generation"""
    prompt: str = Field(
        ..., 
        min_length=10, 
        max_length=2000, 
        description="Natural language description of desired presentation"
    )
    data_source: Optional[str] = Field(None, description="Optional data source file")
    template_preference: Optional[TemplateTypeEnum] = Field(
        None, description="Preferred template type"
    )
    additional_context: Optional[Dict[str, Any]] = Field(
        None, description="Additional context for AI processing"
    )


class BatchGenerationRequest(BaseSchema):
    """Schema for batch presentation generation"""
    template_id: str = Field(..., description="Template ID to use")
    data_source: str = Field(..., description="Path to data source file")
    output_prefix: Optional[str] = Field("presentation", description="Output file prefix")
    max_presentations: Optional[int] = Field(
        100, ge=1, le=1000, description="Maximum presentations to generate"
    )
    enable_ai_insights: bool = Field(True, description="Enable AI insight generation")
    custom_mappings: Optional[Dict[str, Any]] = Field(
        None, description="Override default template mappings"
    )


class PresentationResponse(BaseSchema):
    """Schema for presentation responses"""
    id: str
    title: str
    description: Optional[str]
    template_id: str
    file_path: str
    file_size: Optional[int]
    slide_count: int
    chart_count: int
    image_count: int
    ai_insights: Optional[Dict[str, Any]]
    ai_summary: Optional[str]
    ai_recommendations: Optional[List[str]]
    data_source: Optional[str]
    data_rows_processed: Optional[int]
    generated_from_prompt: Optional[str]
    generation_time: Optional[float]
    created_at: datetime
    updated_at: datetime
    download_count: int
    last_accessed_at: Optional[datetime]


class PresentationList(BaseSchema):
    """Schema for presentation list responses"""
    presentations: List[PresentationResponse]
    total_count: int
    page: int
    page_size: int
    has_next: bool
    has_previous: bool


# Generation job schemas
class GenerationJobResponse(BaseSchema):
    """Schema for generation job responses"""
    id: str
    job_type: str
    status: GenerationStatusEnum
    template_id: Optional[str]
    user_prompt: Optional[str]
    total_items: int
    completed_items: int
    failed_items: int
    progress_percentage: float
    output_files: Optional[List[str]]
    generated_presentations: Optional[List[str]]
    error_message: Optional[str]
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
    total_duration: Optional[float]
    ai_requests_count: int
    charts_generated_count: int
    created_at: datetime
    updated_at: datetime


# Data source schemas
class DataSourceResponse(BaseSchema):
    """Schema for data source responses"""
    id: str
    original_filename: str
    file_size: int
    file_type: str
    row_count: Optional[int]
    column_count: Optional[int]
    column_names: Optional[List[str]]
    sample_data: Optional[Dict[str, Any]]
    is_processed: bool
    processing_errors: Optional[List[str]]
    ai_data_summary: Optional[str]
    suggested_charts: Optional[List[Dict[str, Any]]]
    uploaded_at: datetime
    processed_at: Optional[datetime]
    last_used_at: Optional[datetime]


# AI enhancement schemas
class AIInsightRequest(BaseSchema):
    """Schema for AI insight generation requests"""
    data: Dict[str, Any] = Field(..., description="Data to analyze")
    context: Optional[str] = Field(None, description="Additional context for analysis")
    insight_types: Optional[List[str]] = Field(
        default=["summary", "insights", "recommendations"],
        description="Types of insights to generate"
    )


class AIInsightResponse(BaseSchema):
    """Schema for AI insight responses"""
    summary: Optional[str] = Field(None, description="Executive summary")
    insights: Optional[List[str]] = Field(None, description="Key insights")
    recommendations: Optional[List[str]] = Field(None, description="Action recommendations")
    narrative: Optional[str] = Field(None, description="Story narrative")
    confidence_score: Optional[float] = Field(None, ge=0.0, le=1.0, description="AI confidence")
    generation_time: float = Field(..., description="Time taken to generate insights")


class ChartRecommendationRequest(BaseSchema):
    """Schema for AI chart recommendation requests"""
    data_columns: List[str] = Field(..., min_items=1, description="Available data columns")
    sample_data: Optional[Dict[str, Any]] = Field(None, description="Sample data for analysis")
    context_goal: Optional[str] = Field(
        "Visualize data effectively",
        description="User's visualization goal"
    )


class ChartRecommendationResponse(BaseSchema):
    """Schema for AI chart recommendation responses"""
    chart_type: ChartTypeEnum = Field(..., description="Recommended chart type")
    data_columns: List[str] = Field(..., description="Columns to use in chart")
    title: str = Field(..., description="Suggested chart title")
    rationale: str = Field(..., description="AI reasoning for recommendation")
    confidence_score: float = Field(..., ge=0.0, le=1.0, description="Recommendation confidence")
    alternative_options: Optional[List[Dict[str, Any]]] = Field(
        None, description="Alternative chart options"
    )


class SlideLayoutRecommendation(BaseSchema):
    """Schema for slide layout recommendations"""
    layout_name: str = Field(..., description="Recommended layout name")
    rationale: str = Field(..., description="Reasoning for layout choice")
    content_fit_score: float = Field(..., ge=0.0, le=1.0, description="How well content fits")


# Error schemas
class ErrorResponse(BaseModel):
    """Schema for error responses"""
    error: str = Field(..., description="Error message")
    detail: Optional[str] = Field(None, description="Detailed error information")
    error_code: Optional[str] = Field(None, description="Error code for client handling")
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class ValidationErrorResponse(BaseModel):
    """Schema for validation error responses"""
    error: str = Field(default="Validation error")
    details: List[Dict[str, Any]] = Field(..., description="Validation error details")
    timestamp: datetime = Field(default_factory=datetime.utcnow)


# Status and health schemas
class HealthResponse(BaseModel):
    """Schema for health check responses"""
    status: str = Field(..., description="Overall health status")
    timestamp: float = Field(..., description="Unix timestamp")
    version: str = Field(..., description="API version")
    environment: str = Field(..., description="Environment name")


class ServiceStatus(BaseModel):
    """Schema for individual service status"""
    name: str = Field(..., description="Service name")
    status: str = Field(..., description="Service status")
    details: Optional[Dict[str, Any]] = Field(None, description="Additional status details")


class StatusResponse(BaseModel):
    """Schema for comprehensive status responses"""
    api: str = Field(..., description="API status")
    timestamp: float = Field(..., description="Unix timestamp")
    services: Dict[str, str] = Field(..., description="Service statuses")
    metrics: Optional[Dict[str, Any]] = Field(None, description="Performance metrics")


# Validators
@validator('data_columns')
def validate_data_columns(cls, v):
    """Validate data columns are not empty strings"""
    if not v:
        raise ValueError("At least one data column must be specified")
    for col in v:
        if not col.strip():
            raise ValueError("Data column names cannot be empty")
    return v


@validator('file_path')
def validate_file_path(cls, v):
    """Validate file path format"""
    if not v or not v.strip():
        raise ValueError("File path cannot be empty")
    return v.strip()


# Response wrapper
class APIResponse(BaseModel):
    """Generic API response wrapper"""
    success: bool = Field(..., description="Whether request was successful")
    message: Optional[str] = Field(None, description="Response message")
    data: Optional[Any] = Field(None, description="Response data")
    errors: Optional[List[str]] = Field(None, description="Error messages")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Additional metadata")