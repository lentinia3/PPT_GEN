"""
Template Management API Endpoints

REST API endpoints for PowerPoint template management,
including CRUD operations, template validation, and
template customization features.
"""

import os
import uuid
import shutil
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from pathlib import Path

from fastapi import (
    APIRouter, Depends, HTTPException, status,
    Query, Path as PathParam, UploadFile, File, Form
)
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from pptx import Presentation

from app.core.config import get_settings
from app.core.database import get_db
from app.models.presentation import (
    PresentationTemplate, TemplateType, Presentation as PresentationModel
)
from app.schemas.presentation import (
    TemplateCreate, TemplateUpdate, TemplateResponse,
    APIResponse, ErrorResponse, SlideMapping
)
from app.utils.logging import logger, RequestLogger, log_function_call

router = APIRouter()
settings = get_settings()


@router.post("/",
            response_model=APIResponse,
            status_code=status.HTTP_201_CREATED,
            summary="Create Template",
            description="Create a new PowerPoint template with mappings")
async def create_template(
    template_data: TemplateCreate,
    template_file: UploadFile = File(..., description="PowerPoint template file (.pptx)"),
    db: Session = Depends(get_db)
):
    """
    Create a new PowerPoint template
    
    Uploads a PowerPoint template file and creates the associated
    configuration with slide mappings and branding options.
    """
    request_id = str(uuid.uuid4())
    
    with RequestLogger(request_id) as req_logger:
        req_logger.info(f"Creating template: {template_data.name}")
        
        try:
            # Validate file type
            if not template_file.filename.lower().endswith('.pptx'):
                raise HTTPException(
                    status_code=400,
                    detail="Template file must be a PowerPoint file (.pptx)"
                )
            
            # Check if template name already exists
            existing = db.query(PresentationTemplate).filter_by(name=template_data.name).first()
            if existing:
                raise HTTPException(
                    status_code=409,
                    detail=f"Template with name '{template_data.name}' already exists"
                )
            
            # Generate unique filename and save template file
            template_id = str(uuid.uuid4())
            filename = f"{template_id}_{template_file.filename}"
            file_path = Path(settings.presentation.template_directory) / filename
            
            # Ensure template directory exists
            file_path.parent.mkdir(parents=True, exist_ok=True)
            
            # Save uploaded file
            with open(file_path, "wb") as buffer:
                content = await template_file.read()
                buffer.write(content)
            
            # Validate PowerPoint file
            try:
                prs = Presentation(str(file_path))
                slide_count = len(prs.slides)
                req_logger.info(f"Template validated: {slide_count} slides")
            except Exception as e:
                # Clean up file on validation error
                if file_path.exists():
                    file_path.unlink()
                raise HTTPException(
                    status_code=400,
                    detail=f"Invalid PowerPoint file: {str(e)}"
                )
            
            # Calculate file hash
            file_hash = _calculate_file_hash(content)
            
            # Create template record
            template = PresentationTemplate(
                id=template_id,
                name=template_data.name,
                description=template_data.description,
                template_type=template_data.template_type,
                file_path=str(file_path),
                file_size=len(content),
                file_hash=file_hash,
                slide_mappings=[mapping.dict() for mapping in template_data.slide_mappings],
                brand_colors=template_data.brand_colors,
                font_settings=template_data.font_settings,
                layout_options=template_data.layout_options
            )
            
            db.add(template)
            db.commit()
            
            return APIResponse(
                success=True,
                message="Template created successfully",
                data={
                    "template_id": template_id,
                    "name": template_data.name,
                    "file_path": str(file_path),
                    "slide_count": slide_count
                }
            )
            
        except HTTPException:
            raise
        except Exception as e:
            req_logger.error(f"Template creation failed: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"Failed to create template: {str(e)}"
            )


@router.get("/",
           response_model=List[TemplateResponse],
           summary="List Templates",
           description="Get list of available PowerPoint templates")
async def list_templates(
    template_type: Optional[TemplateType] = Query(None, description="Filter by template type"),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    search: Optional[str] = Query(None, description="Search in name/description"),
    limit: int = Query(50, ge=1, le=100, description="Maximum number of templates"),
    db: Session = Depends(get_db)
):
    """
    List available templates with filtering options
    """
    query = db.query(PresentationTemplate)
    
    # Apply filters
    if template_type:
        query = query.filter(PresentationTemplate.template_type == template_type)
    
    if is_active is not None:
        query = query.filter(PresentationTemplate.is_active == is_active)
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            db.func.or_(
                PresentationTemplate.name.ilike(search_term),
                PresentationTemplate.description.ilike(search_term)
            )
        )
    
    templates = query.order_by(desc(PresentationTemplate.usage_count))\
                    .limit(limit)\
                    .all()
    
    return [TemplateResponse.from_orm(template) for template in templates]


@router.get("/{template_id}",
           response_model=TemplateResponse,
           summary="Get Template Details",
           description="Get detailed information about a specific template")
async def get_template(
    template_id: str = PathParam(..., description="Template ID"),
    db: Session = Depends(get_db)
):
    """
    Get template details by ID
    """
    template = db.query(PresentationTemplate).filter_by(id=template_id).first()
    
    if not template:
        raise HTTPException(
            status_code=404,
            detail="Template not found"
        )
    
    return TemplateResponse.from_orm(template)


@router.put("/{template_id}",
           response_model=APIResponse,
           summary="Update Template",
           description="Update template configuration and settings")
async def update_template(
    template_id: str = PathParam(..., description="Template ID"),
    template_update: TemplateUpdate,
    db: Session = Depends(get_db)
):
    """
    Update template configuration
    
    Updates template metadata, slide mappings, and branding settings.
    Does not update the actual PowerPoint file.
    """
    template = db.query(PresentationTemplate).filter_by(id=template_id).first()
    
    if not template:
        raise HTTPException(
            status_code=404,
            detail="Template not found"
        )
    
    try:
        # Update fields that were provided
        update_data = template_update.dict(exclude_unset=True)
        
        for field, value in update_data.items():
            if field == "slide_mappings" and value is not None:
                # Convert SlideMapping objects to dicts
                setattr(template, field, [mapping.dict() for mapping in value])
            else:
                setattr(template, field, value)
        
        template.updated_at = datetime.now(timezone.utc)
        
        db.commit()
        
        return APIResponse(
            success=True,
            message="Template updated successfully",
            data={"template_id": template_id}
        )
        
    except Exception as e:
        db.rollback()
        logger.error(f"Template update failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to update template: {str(e)}"
        )


@router.delete("/{template_id}",
              response_model=APIResponse,
              summary="Delete Template",
              description="Delete a template and its associated file")
async def delete_template(
    template_id: str = PathParam(..., description="Template ID"),
    force: bool = Query(False, description="Force delete even if used by presentations"),
    db: Session = Depends(get_db)
):
    """
    Delete template and associated files
    
    By default, prevents deletion if template is used by existing presentations.
    Use force=true to delete anyway (presentations will be orphaned).
    """
    template = db.query(PresentationTemplate).filter_by(id=template_id).first()
    
    if not template:
        raise HTTPException(
            status_code=404,
            detail="Template not found"
        )
    
    # Check if template is used by presentations
    if not force:
        presentation_count = db.query(PresentationModel).filter_by(template_id=template_id).count()
        if presentation_count > 0:
            raise HTTPException(
                status_code=409,
                detail=f"Template is used by {presentation_count} presentations. Use force=true to delete anyway."
            )
    
    try:
        # Delete template file
        file_path = Path(template.file_path)
        if file_path.exists():
            file_path.unlink()
        
        # Delete database record
        db.delete(template)
        db.commit()
        
        return APIResponse(
            success=True,
            message="Template deleted successfully"
        )
        
    except Exception as e:
        db.rollback()
        logger.error(f"Template deletion failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to delete template: {str(e)}"
        )


@router.get("/{template_id}/download",
           summary="Download Template File",
           description="Download the PowerPoint template file")
async def download_template(
    template_id: str = PathParam(..., description="Template ID"),
    db: Session = Depends(get_db)
):
    """
    Download template PowerPoint file
    """
    template = db.query(PresentationTemplate).filter_by(id=template_id).first()
    
    if not template:
        raise HTTPException(
            status_code=404,
            detail="Template not found"
        )
    
    file_path = Path(template.file_path)
    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Template file not found"
        )
    
    return FileResponse(
        path=str(file_path),
        filename=f"{template.name}.pptx",
        media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation"
    )


@router.post("/{template_id}/validate",
            response_model=APIResponse,
            summary="Validate Template",
            description="Validate template structure and mappings")
async def validate_template(
    template_id: str = PathParam(..., description="Template ID"),
    db: Session = Depends(get_db)
):
    """
    Validate template structure and configuration
    
    Checks that the PowerPoint file is valid, slide layouts exist,
    and mappings are correctly configured.
    """
    template = db.query(PresentationTemplate).filter_by(id=template_id).first()
    
    if not template:
        raise HTTPException(
            status_code=404,
            detail="Template not found"
        )
    
    file_path = Path(template.file_path)
    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Template file not found"
        )
    
    validation_results = {
        "template_valid": False,
        "slide_count": 0,
        "layout_validation": [],
        "mapping_validation": [],
        "issues": []
    }
    
    try:
        # Load and validate PowerPoint file
        prs = Presentation(str(file_path))
        validation_results["template_valid"] = True
        validation_results["slide_count"] = len(prs.slides)
        
        # Validate slide layouts
        available_layouts = len(prs.slide_layouts)
        for i, mapping in enumerate(template.slide_mappings):
            layout_idx = mapping.get("slide_layout", 0)
            if layout_idx >= available_layouts:
                validation_results["issues"].append(
                    f"Mapping {i}: Layout index {layout_idx} not available (max: {available_layouts-1})"
                )
            else:
                validation_results["layout_validation"].append({
                    "mapping_index": i,
                    "layout_index": layout_idx,
                    "valid": True
                })
        
        # Validate slide mappings
        for i, slide in enumerate(prs.slides):
            if i < len(template.slide_mappings):
                mapping = template.slide_mappings[i]
                
                # Check text placeholders
                slide_placeholders = [p.name for p in slide.placeholders if hasattr(p, 'name')]
                text_mappings = mapping.get("text_mappings", {})
                
                for placeholder_name in text_mappings.keys():
                    if placeholder_name not in slide_placeholders:
                        validation_results["issues"].append(
                            f"Slide {i}: Placeholder '{placeholder_name}' not found"
                        )
                
                validation_results["mapping_validation"].append({
                    "slide_index": i,
                    "placeholders_found": slide_placeholders,
                    "text_mappings_valid": len([p for p in text_mappings.keys() if p in slide_placeholders])
                })
        
        # Overall validation status
        is_valid = len(validation_results["issues"]) == 0
        
        return APIResponse(
            success=True,
            message=f"Template validation completed - {'Valid' if is_valid else 'Issues found'}",
            data=validation_results
        )
        
    except Exception as e:
        logger.error(f"Template validation failed: {str(e)}")
        return APIResponse(
            success=False,
            message="Template validation failed",
            data={
                **validation_results,
                "error": str(e)
            }
        )


@router.post("/{template_id}/set-default",
            response_model=APIResponse,
            summary="Set Default Template",
            description="Set a template as the default for its type")
async def set_default_template(
    template_id: str = PathParam(..., description="Template ID"),
    db: Session = Depends(get_db)
):
    """
    Set template as default for its type
    
    Only one template per type can be default. This will unset
    the current default for the same template type.
    """
    template = db.query(PresentationTemplate).filter_by(id=template_id).first()
    
    if not template:
        raise HTTPException(
            status_code=404,
            detail="Template not found"
        )
    
    try:
        # Unset current default for this type
        db.query(PresentationTemplate)\
          .filter_by(template_type=template.template_type, is_default=True)\
          .update({"is_default": False})
        
        # Set this template as default
        template.is_default = True
        template.updated_at = datetime.now(timezone.utc)
        
        db.commit()
        
        return APIResponse(
            success=True,
            message=f"Template '{template.name}' set as default for {template.template_type}"
        )
        
    except Exception as e:
        db.rollback()
        logger.error(f"Setting default template failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to set default template: {str(e)}"
        )


@router.post("/{template_id}/clone",
            response_model=APIResponse,
            summary="Clone Template",
            description="Create a copy of an existing template")
async def clone_template(
    template_id: str = PathParam(..., description="Template ID to clone"),
    new_name: str = Form(..., description="Name for the cloned template"),
    db: Session = Depends(get_db)
):
    """
    Clone an existing template
    
    Creates a complete copy of the template including the PowerPoint file
    and all configuration settings.
    """
    original_template = db.query(PresentationTemplate).filter_by(id=template_id).first()
    
    if not original_template:
        raise HTTPException(
            status_code=404,
            detail="Template to clone not found"
        )
    
    # Check if new name already exists
    existing = db.query(PresentationTemplate).filter_by(name=new_name).first()
    if existing:
        raise HTTPException(
            status_code=409,
            detail=f"Template with name '{new_name}' already exists"
        )
    
    try:
        # Generate new ID and filename
        new_template_id = str(uuid.uuid4())
        original_path = Path(original_template.file_path)
        new_filename = f"{new_template_id}_{original_path.name}"
        new_file_path = original_path.parent / new_filename
        
        # Copy template file
        shutil.copy2(original_path, new_file_path)
        
        # Create new template record
        new_template = PresentationTemplate(
            id=new_template_id,
            name=new_name,
            description=f"Cloned from {original_template.name}",
            template_type=original_template.template_type,
            file_path=str(new_file_path),
            file_size=original_template.file_size,
            file_hash=original_template.file_hash,  # Same file content
            slide_mappings=original_template.slide_mappings.copy(),
            brand_colors=original_template.brand_colors.copy() if original_template.brand_colors else None,
            font_settings=original_template.font_settings.copy() if original_template.font_settings else None,
            layout_options=original_template.layout_options.copy() if original_template.layout_options else None,
            is_default=False  # Cloned templates are never default
        )
        
        db.add(new_template)
        db.commit()
        
        return APIResponse(
            success=True,
            message="Template cloned successfully",
            data={
                "original_template_id": template_id,
                "new_template_id": new_template_id,
                "new_name": new_name,
                "file_path": str(new_file_path)
            }
        )
        
    except Exception as e:
        db.rollback()
        # Clean up copied file on error
        if new_file_path.exists():
            new_file_path.unlink()
        
        logger.error(f"Template cloning failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to clone template: {str(e)}"
        )


@router.get("/{template_id}/usage-stats",
           response_model=APIResponse,
           summary="Get Template Usage Statistics",
           description="Get usage statistics for a template")
async def get_template_usage_stats(
    template_id: str = PathParam(..., description="Template ID"),
    db: Session = Depends(get_db)
):
    """
    Get detailed usage statistics for a template
    """
    template = db.query(PresentationTemplate).filter_by(id=template_id).first()
    
    if not template:
        raise HTTPException(
            status_code=404,
            detail="Template not found"
        )
    
    # Get presentation statistics
    presentations = db.query(PresentationModel).filter_by(template_id=template_id)
    
    stats = {
        "template_id": template_id,
        "template_name": template.name,
        "total_presentations": presentations.count(),
        "total_downloads": db.query(func.sum(PresentationModel.download_count))\
                            .filter_by(template_id=template_id)\
                            .scalar() or 0,
        "usage_count": template.usage_count,
        "last_used": template.last_used_at,
        "created_at": template.created_at,
        "recent_presentations": []
    }
    
    # Get recent presentations
    recent = presentations.order_by(desc(PresentationModel.created_at)).limit(5).all()
    stats["recent_presentations"] = [
        {
            "id": p.id,
            "title": p.title,
            "created_at": p.created_at,
            "download_count": p.download_count
        }
        for p in recent
    ]
    
    return APIResponse(
        success=True,
        message="Template usage statistics retrieved",
        data=stats
    )


# Utility functions
def _calculate_file_hash(content: bytes) -> str:
    """Calculate SHA-256 hash of file content"""
    import hashlib
    return hashlib.sha256(content).hexdigest()


# Template health check
@router.get("/health",
           summary="Template Service Health Check",
           description="Check health of template management service")
async def health_check(db: Session = Depends(get_db)):
    """
    Health check for template management service
    """
    try:
        # Check database connectivity
        template_count = db.query(PresentationTemplate).count()
        
        # Check template directory
        template_dir = Path(settings.presentation.template_directory)
        template_dir_exists = template_dir.exists()
        template_files_count = len(list(template_dir.glob("*.pptx"))) if template_dir_exists else 0
        
        return {
            "status": "healthy",
            "template_directory_exists": template_dir_exists,
            "template_count_db": template_count,
            "template_files_count": template_files_count,
            "template_directory": str(template_dir),
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }