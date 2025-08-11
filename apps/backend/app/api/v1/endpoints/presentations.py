"""
Presentation API Endpoints

REST API endpoints for PowerPoint presentation generation,
including single generation, batch processing, conversational
interface, and AI-powered features.
"""

import os
import uuid
import time
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from pathlib import Path

from fastapi import (
    APIRouter, Depends, HTTPException, status, 
    BackgroundTasks, Query, Path as PathParam,
    UploadFile, File, Form
)
from fastapi.responses import FileResponse, StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
import pandas as pd

from app.core.config import get_settings, is_feature_enabled
from app.models.presentation import (
    Presentation as PresentationModel, GenerationJob,
    DataSource, GenerationStatus
)
from app.schemas.presentation import (
    PresentationCreate, PresentationResponse, PresentationList,
    BatchGenerationRequest, PresentationFromPrompt,
    GenerationJobResponse, AIInsightRequest, AIInsightResponse,
    ChartRecommendationRequest, ChartRecommendationResponse,
    APIResponse, ErrorResponse
)
from app.services.presentation_generator import (
    PresentationGeneratorService, GenerationResult
)
from app.services.ai_enhancer import AIEnhancerService
from app.utils.logging import logger, RequestLogger, log_function_call
from app.core.database import get_db


router = APIRouter()
settings = get_settings()


# Dependency injection helpers
def get_presentation_service(db: Session = Depends(get_db)) -> PresentationGeneratorService:
    """Get presentation generator service with database session"""
    service = PresentationGeneratorService()
    service.set_db_session(db)
    return service


def get_ai_service() -> AIEnhancerService:
    """Get AI enhancer service"""
    return AIEnhancerService()


# Presentation CRUD endpoints
@router.post("/", 
            response_model=APIResponse,
            status_code=status.HTTP_201_CREATED,
            summary="Generate Single Presentation",
            description="Generate a single PowerPoint presentation from template and data")
async def create_presentation(
    request: PresentationCreate,
    background_tasks: BackgroundTasks,
    service: PresentationGeneratorService = Depends(get_presentation_service),
    db: Session = Depends(get_db)
):
    """
    Generate a single PowerPoint presentation
    
    Creates a presentation using the specified template and data.
    Supports custom data input or file-based data sources.
    """
    request_id = str(uuid.uuid4())
    
    with RequestLogger(request_id) as req_logger:
        req_logger.info(f"Creating presentation: {request.title}")
        
        try:
            # Validate template exists
            template = db.query(PresentationModel).filter_by(id=request.template_id).first()
            if not template:
                raise HTTPException(
                    status_code=404,
                    detail=f"Template {request.template_id} not found"
                )
            
            # Generate presentation
            result = await service.generate_single_presentation(request)
            
            if result.success:
                # Schedule cleanup in background
                background_tasks.add_task(
                    service.cleanup_old_files,
                    max_age_days=settings.presentation.max_file_age_days
                )
                
                return APIResponse(
                    success=True,
                    message="Presentation generated successfully",
                    data={
                        "presentation_id": result.presentation_id,
                        "file_path": result.file_path,
                        "generation_time": result.generation_time,
                        "slides_count": result.slides_count,
                        "charts_count": result.charts_count
                    }
                )
            else:
                raise HTTPException(
                    status_code=500,
                    detail=result.error_message
                )
                
        except HTTPException:
            raise
        except Exception as e:
            req_logger.error(f"Presentation generation failed: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"Failed to generate presentation: {str(e)}"
            )


@router.post("/batch",
            response_model=APIResponse,
            summary="Generate Batch Presentations",
            description="Generate multiple presentations from a data source file")
async def create_batch_presentations(
    request: BatchGenerationRequest,
    background_tasks: BackgroundTasks,
    service: PresentationGeneratorService = Depends(get_presentation_service)
):
    """
    Generate multiple presentations from data source
    
    Processes a CSV, Excel, or JSON file to create multiple presentations
    using the specified template. Supports concurrent processing.
    """
    if not is_feature_enabled("BATCH_PROCESSING"):
        raise HTTPException(
            status_code=403,
            detail="Batch processing is disabled"
        )
    
    request_id = str(uuid.uuid4())
    
    with RequestLogger(request_id) as req_logger:
        req_logger.info(f"Starting batch generation: {request.data_source}")
        
        try:
            # Validate data source file exists
            if not os.path.exists(request.data_source):
                raise HTTPException(
                    status_code=404,
                    detail="Data source file not found"
                )
            
            # Start batch generation (runs in background)
            background_tasks.add_task(
                _run_batch_generation,
                request,
                service,
                request_id
            )
            
            return APIResponse(
                success=True,
                message="Batch generation started",
                data={
                    "request_id": request_id,
                    "status": "in_progress",
                    "estimated_time": "5-10 minutes",
                    "check_status_url": f"/api/v1/presentations/jobs/{request_id}"
                }
            )
            
        except HTTPException:
            raise
        except Exception as e:
            req_logger.error(f"Batch generation failed to start: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"Failed to start batch generation: {str(e)}"
            )


@router.post("/conversational",
            response_model=APIResponse,
            summary="Generate from Natural Language",
            description="Generate presentation from conversational prompt")
async def create_from_prompt(
    request: PresentationFromPrompt,
    service: PresentationGeneratorService = Depends(get_presentation_service)
):
    """
    Generate presentation from natural language prompt
    
    Implementation of conversational interface that interprets
    natural language requests and generates appropriate presentations.
    """
    if not is_feature_enabled("CONVERSATIONAL_API"):
        raise HTTPException(
            status_code=403,
            detail="Conversational API is disabled"
        )
    
    request_id = str(uuid.uuid4())
    
    with RequestLogger(request_id) as req_logger:
        req_logger.info(f"Conversational generation: {request.prompt[:100]}...")
        
        try:
            # Generate from prompt
            result = await service.generate_from_prompt(
                prompt=request.prompt,
                data_source=request.data_source,
                template_preference=request.template_preference
            )
            
            if result.success:
                return APIResponse(
                    success=True,
                    message="Presentation generated from prompt",
                    data={
                        "presentation_id": result.presentation_id,
                        "file_path": result.file_path,
                        "generation_time": result.generation_time,
                        "slides_count": result.slides_count,
                        "charts_count": result.charts_count,
                        "parsed_request": "Available in presentation metadata"
                    }
                )
            else:
                raise HTTPException(
                    status_code=500,
                    detail=result.error_message
                )
                
        except HTTPException:
            raise
        except Exception as e:
            req_logger.error(f"Conversational generation failed: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"Failed to generate from prompt: {str(e)}"
            )


@router.get("/",
           response_model=PresentationList,
           summary="List Presentations",
           description="Get paginated list of generated presentations")
async def list_presentations(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    template_id: Optional[str] = Query(None, description="Filter by template ID"),
    search: Optional[str] = Query(None, description="Search in title/description"),
    db: Session = Depends(get_db)
):
    """
    List generated presentations with pagination and filtering
    """
    query = db.query(PresentationModel)
    
    # Apply filters
    if template_id:
        query = query.filter(PresentationModel.template_id == template_id)
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            db.func.or_(
                PresentationModel.title.ilike(search_term),
                PresentationModel.description.ilike(search_term)
            )
        )
    
    # Get total count
    total_count = query.count()
    
    # Apply pagination
    offset = (page - 1) * page_size
    presentations = query.order_by(desc(PresentationModel.created_at))\
                        .offset(offset)\
                        .limit(page_size)\
                        .all()
    
    # Convert to response format
    presentation_responses = [
        PresentationResponse.from_orm(p) for p in presentations
    ]
    
    return PresentationList(
        presentations=presentation_responses,
        total_count=total_count,
        page=page,
        page_size=page_size,
        has_next=offset + page_size < total_count,
        has_previous=page > 1
    )


@router.get("/{presentation_id}",
           response_model=PresentationResponse,
           summary="Get Presentation Details",
           description="Get detailed information about a specific presentation")
async def get_presentation(
    presentation_id: str = PathParam(..., description="Presentation ID"),
    db: Session = Depends(get_db)
):
    """
    Get presentation details by ID
    """
    presentation = db.query(PresentationModel).filter_by(id=presentation_id).first()
    
    if not presentation:
        raise HTTPException(
            status_code=404,
            detail="Presentation not found"
        )
    
    # Update access tracking
    presentation.last_accessed_at = datetime.now(timezone.utc)
    db.commit()
    
    return PresentationResponse.from_orm(presentation)


@router.get("/{presentation_id}/download",
           summary="Download Presentation",
           description="Download the generated PowerPoint file")
async def download_presentation(
    presentation_id: str = PathParam(..., description="Presentation ID"),
    db: Session = Depends(get_db)
):
    """
    Download presentation file
    """
    presentation = db.query(PresentationModel).filter_by(id=presentation_id).first()
    
    if not presentation:
        raise HTTPException(
            status_code=404,
            detail="Presentation not found"
        )
    
    file_path = Path(presentation.file_path)
    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Presentation file not found"
        )
    
    # Update download tracking
    presentation.download_count += 1
    presentation.last_accessed_at = datetime.now(timezone.utc)
    db.commit()
    
    return FileResponse(
        path=str(file_path),
        filename=f"{presentation.title}.pptx",
        media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation"
    )


@router.delete("/{presentation_id}",
              response_model=APIResponse,
              summary="Delete Presentation",
              description="Delete a presentation and its associated files")
async def delete_presentation(
    presentation_id: str = PathParam(..., description="Presentation ID"),
    db: Session = Depends(get_db)
):
    """
    Delete presentation and associated files
    """
    presentation = db.query(PresentationModel).filter_by(id=presentation_id).first()
    
    if not presentation:
        raise HTTPException(
            status_code=404,
            detail="Presentation not found"
        )
    
    # Delete file if exists
    file_path = Path(presentation.file_path)
    if file_path.exists():
        try:
            file_path.unlink()
        except Exception as e:
            logger.error(f"Failed to delete file {file_path}: {e}")
    
    # Delete database record
    db.delete(presentation)
    db.commit()
    
    return APIResponse(
        success=True,
        message="Presentation deleted successfully"
    )


# Generation job endpoints
@router.get("/jobs/{job_id}",
           response_model=GenerationJobResponse,
           summary="Get Generation Job Status",
           description="Check status of batch generation job")
async def get_generation_job(
    job_id: str = PathParam(..., description="Generation job ID"),
    db: Session = Depends(get_db)
):
    """
    Get generation job status and progress
    """
    job = db.query(GenerationJob).filter_by(id=job_id).first()
    
    if not job:
        raise HTTPException(
            status_code=404,
            detail="Generation job not found"
        )
    
    return GenerationJobResponse.from_orm(job)


@router.get("/jobs",
           response_model=List[GenerationJobResponse],
           summary="List Generation Jobs",
           description="List recent generation jobs with status")
async def list_generation_jobs(
    status: Optional[GenerationStatus] = Query(None, description="Filter by status"),
    limit: int = Query(50, ge=1, le=100, description="Maximum number of jobs"),
    db: Session = Depends(get_db)
):
    """
    List generation jobs with optional status filtering
    """
    query = db.query(GenerationJob)
    
    if status:
        query = query.filter(GenerationJob.status == status)
    
    jobs = query.order_by(desc(GenerationJob.created_at))\
               .limit(limit)\
               .all()
    
    return [GenerationJobResponse.from_orm(job) for job in jobs]


# AI enhancement endpoints
@router.post("/ai/insights",
            response_model=AIInsightResponse,
            summary="Generate AI Insights",
            description="Generate AI-powered insights from business data")
async def generate_ai_insights(
    request: AIInsightRequest,
    ai_service: AIEnhancerService = Depends(get_ai_service)
):
    """
    Generate AI insights from data
    
    Uses advanced AI to analyze business data and generate
    executive summaries, key insights, and recommendations.
    """
    if not is_feature_enabled("AI_INSIGHTS"):
        raise HTTPException(
            status_code=403,
            detail="AI insights feature is disabled"
        )
    
    try:
        start_time = time.time()
        insights = await ai_service.generate_insights(request.data)
        generation_time = time.time() - start_time
        
        return AIInsightResponse(
            summary=insights.get("executive_summary"),
            insights=insights.get("key_insights", []),
            recommendations=insights.get("recommendations", []),
            narrative=insights.get("narrative"),
            confidence_score=insights.get("confidence_level", 0.8),
            generation_time=generation_time
        )
        
    except Exception as e:
        logger.error(f"AI insights generation failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate AI insights: {str(e)}"
        )


@router.post("/ai/chart-recommendations",
            response_model=ChartRecommendationResponse,
            summary="Get Chart Recommendations",
            description="Get AI-powered chart type recommendations")
async def get_chart_recommendations(
    request: ChartRecommendationRequest,
    ai_service: AIEnhancerService = Depends(get_ai_service)
):
    """
    Get AI recommendations for chart visualizations
    
    Analyzes data characteristics and user goals to recommend
    the most effective chart types and configurations.
    """
    if not is_feature_enabled("CHART_RECOMMENDATIONS"):
        raise HTTPException(
            status_code=403,
            detail="Chart recommendations feature is disabled"
        )
    
    try:
        # Convert sample data if provided
        sample_df = None
        if request.sample_data:
            sample_df = pd.DataFrame(request.sample_data)
        
        recommendation = await ai_service.recommend_visualization(
            data_columns=request.data_columns,
            sample_data=sample_df,
            context_goal=request.context_goal
        )
        
        return recommendation
        
    except Exception as e:
        logger.error(f"Chart recommendation failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get chart recommendations: {str(e)}"
        )


# File upload endpoints
@router.post("/upload-data",
            response_model=APIResponse,
            summary="Upload Data Source",
            description="Upload data file for presentation generation")
async def upload_data_source(
    file: UploadFile = File(..., description="Data file (CSV, Excel, or JSON)"),
    db: Session = Depends(get_db)
):
    """
    Upload and process data source file
    """
    # Validate file type
    allowed_extensions = ['.csv', '.xlsx', '.xls', '.json']
    file_ext = Path(file.filename).suffix.lower()
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Allowed: {', '.join(allowed_extensions)}"
        )
    
    # Check file size
    if file.size > settings.presentation.max_file_size_mb * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum size: {settings.presentation.max_file_size_mb}MB"
        )
    
    try:
        # Generate unique filename
        upload_id = str(uuid.uuid4())
        filename = f"{upload_id}_{file.filename}"
        file_path = Path(settings.UPLOAD_PATH) / filename
        
        # Save file
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        # Process file to extract metadata
        try:
            if file_ext == '.csv':
                df = pd.read_csv(file_path)
            elif file_ext in ['.xlsx', '.xls']:
                df = pd.read_excel(file_path)
            elif file_ext == '.json':
                df = pd.read_json(file_path)
            
            # Create data source record
            data_source = DataSource(
                original_filename=file.filename,
                file_path=str(file_path),
                file_size=file.size,
                file_type=file_ext,
                file_hash=_calculate_file_hash(content),
                row_count=len(df),
                column_count=len(df.columns),
                column_names=df.columns.tolist(),
                sample_data=df.head(3).to_dict() if len(df) > 0 else None,
                is_processed=True
            )
            
            db.add(data_source)
            db.commit()
            
            return APIResponse(
                success=True,
                message="Data source uploaded and processed successfully",
                data={
                    "data_source_id": data_source.id,
                    "file_path": str(file_path),
                    "rows": len(df),
                    "columns": len(df.columns),
                    "column_names": df.columns.tolist()
                }
            )
            
        except Exception as e:
            # Clean up file on processing error
            if file_path.exists():
                file_path.unlink()
            raise HTTPException(
                status_code=400,
                detail=f"Failed to process data file: {str(e)}"
            )
            
    except Exception as e:
        logger.error(f"File upload failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to upload file: {str(e)}"
        )


# Utility functions
async def _run_batch_generation(
    request: BatchGenerationRequest,
    service: PresentationGeneratorService,
    request_id: str
):
    """Run batch generation in background"""
    try:
        results = await service.generate_batch_presentations(request)
        logger.info(f"Batch generation {request_id} completed: {len(results)} presentations")
    except Exception as e:
        logger.error(f"Batch generation {request_id} failed: {str(e)}")


def _calculate_file_hash(content: bytes) -> str:
    """Calculate SHA-256 hash of file content"""
    import hashlib
    return hashlib.sha256(content).hexdigest()


# Health check endpoint
@router.get("/health",
           summary="Presentation Service Health Check",
           description="Check health of presentation generation service")
async def health_check(
    service: PresentationGeneratorService = Depends(get_presentation_service),
    ai_service: AIEnhancerService = Depends(get_ai_service)
):
    """
    Health check for presentation services
    """
    service_health = service.health_check()
    ai_health = await ai_service.health_check()
    
    overall_status = "healthy" if (
        service_health.get("status") == "healthy" and 
        ai_health.get("status") == "healthy"
    ) else "degraded"
    
    return {
        "status": overall_status,
        "presentation_service": service_health,
        "ai_service": ai_health,
        "timestamp": datetime.now().isoformat()
    }