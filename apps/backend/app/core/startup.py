"""
Application startup utilities

Handles database initialization, initial data seeding,
and system health checks during application startup.
"""

import os
import asyncio
from pathlib import Path
from typing import Dict, Any

from sqlalchemy.orm import Session
from app.core.database import engine, SessionLocal, create_tables
from app.core.config import get_settings
from app.models.presentation import PresentationTemplate, TemplateType
from app.utils.logging import logger


async def initialize_application() -> Dict[str, Any]:
    """
    Initialize the application on startup
    
    Returns:
        Dict with initialization status and information
    """
    results = {
        "database_initialized": False,
        "tables_created": False,
        "directories_created": False,
        "default_templates_created": False,
        "errors": []
    }
    
    try:
        # Create database tables
        create_tables()
        results["tables_created"] = True
        results["database_initialized"] = True
        logger.info("Database tables created successfully")
        
        # Ensure required directories exist
        _ensure_directories()
        results["directories_created"] = True
        logger.info("Required directories ensured")
        
        # Create default templates if none exist
        with SessionLocal() as db:
            template_count = db.query(PresentationTemplate).count()
            if template_count == 0:
                await _create_default_templates(db)
                results["default_templates_created"] = True
                logger.info("Default templates created")
            else:
                logger.info(f"Found {template_count} existing templates")
        
    except Exception as e:
        error_msg = f"Application initialization failed: {str(e)}"
        logger.error(error_msg)
        results["errors"].append(error_msg)
    
    return results


def _ensure_directories():
    """Ensure all required directories exist"""
    settings = get_settings()
    
    directories = [
        settings.UPLOAD_PATH,
        settings.OUTPUT_PATH,
        settings.TEMP_PATH,
        settings.presentation.output_directory,
        settings.presentation.template_directory,
        settings.presentation.chart_output_directory,
        "logs"
    ]
    
    for directory in directories:
        Path(directory).mkdir(parents=True, exist_ok=True)


async def _create_default_templates(db: Session):
    """Create default template configurations"""
    
    # Note: These are template configurations without actual PowerPoint files
    # In production, you would upload actual .pptx template files
    
    default_templates = [
        {
            "name": "Business Report Template",
            "description": "Standard business report template with executive summary, charts, and data tables",
            "template_type": TemplateType.EXECUTIVE,
            "slide_mappings": [
                {
                    "slide_layout": 0,  # Title slide
                    "text_mappings": {
                        "Title": "title",
                        "Subtitle": "subtitle"
                    },
                    "chart_mappings": {},
                    "image_mappings": {},
                    "table_mappings": {}
                },
                {
                    "slide_layout": 1,  # Content slide
                    "text_mappings": {
                        "Title": "section_title",
                        "Content": "executive_summary"
                    },
                    "chart_mappings": {},
                    "image_mappings": {},
                    "table_mappings": {}
                },
                {
                    "slide_layout": 5,  # Chart slide
                    "text_mappings": {
                        "Title": "chart_title"
                    },
                    "chart_mappings": {
                        "main_chart": {
                            "chart_type": "bar",
                            "data_columns": ["revenue", "profit", "growth"],
                            "context": "Financial performance overview",
                            "position": {"left": 1, "top": 2, "width": 8, "height": 4}
                        }
                    },
                    "image_mappings": {},
                    "table_mappings": {}
                }
            ],
            "brand_colors": {
                "primary": "#003366",
                "secondary": "#0066CC", 
                "accent": "#FF6600"
            },
            "font_settings": {
                "title": {"name": "Arial", "size": 24, "bold": True},
                "body": {"name": "Arial", "size": 14}
            },
            "is_default": True
        },
        {
            "name": "Sales Presentation Template",
            "description": "Sales-focused template with performance metrics and growth charts",
            "template_type": TemplateType.SALES,
            "slide_mappings": [
                {
                    "slide_layout": 0,
                    "text_mappings": {
                        "Title": "company_name",
                        "Subtitle": "sales_period"
                    },
                    "chart_mappings": {},
                    "image_mappings": {},
                    "table_mappings": {}
                },
                {
                    "slide_layout": 5,
                    "text_mappings": {
                        "Title": "Sales Performance"
                    },
                    "chart_mappings": {
                        "sales_chart": {
                            "chart_type": "line",
                            "data_columns": ["q1_sales", "q2_sales", "q3_sales", "q4_sales"],
                            "context": "Quarterly sales trend",
                            "position": {"left": 1, "top": 2, "width": 8, "height": 4}
                        }
                    },
                    "image_mappings": {},
                    "table_mappings": {}
                }
            ],
            "brand_colors": {
                "primary": "#2E8B57",
                "secondary": "#90EE90",
                "accent": "#FFD700"
            },
            "font_settings": {
                "title": {"name": "Calibri", "size": 28, "bold": True},
                "body": {"name": "Calibri", "size": 16}
            }
        },
        {
            "name": "Marketing Analytics Template", 
            "description": "Marketing performance template with campaign metrics and ROI analysis",
            "template_type": TemplateType.MARKETING,
            "slide_mappings": [
                {
                    "slide_layout": 0,
                    "text_mappings": {
                        "Title": "campaign_name",
                        "Subtitle": "reporting_period"
                    },
                    "chart_mappings": {},
                    "image_mappings": {},
                    "table_mappings": {}
                },
                {
                    "slide_layout": 5,
                    "text_mappings": {
                        "Title": "Campaign Performance"
                    },
                    "chart_mappings": {
                        "performance_chart": {
                            "chart_type": "combo",
                            "data_columns": ["impressions", "clicks", "conversions", "roi"],
                            "context": "Marketing campaign effectiveness",
                            "position": {"left": 1, "top": 2, "width": 8, "height": 4}
                        }
                    },
                    "image_mappings": {},
                    "table_mappings": {
                        "metrics_table": ["ctr", "cpc", "cpa", "roas"]
                    }
                }
            ],
            "brand_colors": {
                "primary": "#8A2BE2",
                "secondary": "#DDA0DD",
                "accent": "#FF1493"
            },
            "font_settings": {
                "title": {"name": "Segoe UI", "size": 26, "bold": True},
                "body": {"name": "Segoe UI", "size": 14}
            }
        }
    ]
    
    # Create template records
    for template_data in default_templates:
        # Create dummy template file path (would be real files in production)
        template_path = f"app/templates/default_{template_data['name'].lower().replace(' ', '_')}.pptx"
        
        template = PresentationTemplate(
            name=template_data["name"],
            description=template_data["description"],
            template_type=template_data["template_type"],
            file_path=template_path,
            file_size=1024,  # Dummy size
            file_hash="dummy_hash",  # Would be real hash in production
            slide_mappings=template_data["slide_mappings"],
            brand_colors=template_data["brand_colors"],
            font_settings=template_data["font_settings"],
            is_default=template_data.get("is_default", False)
        )
        
        db.add(template)
    
    db.commit()
    logger.info(f"Created {len(default_templates)} default templates")


async def health_startup_check() -> Dict[str, Any]:
    """
    Perform comprehensive health check on startup
    
    Returns:
        Dict with health check results
    """
    health_results = {
        "overall_status": "healthy",
        "database": {"status": "unknown"},
        "directories": {"status": "unknown"},
        "ai_service": {"status": "unknown"},
        "templates": {"count": 0},
        "timestamp": "unknown"
    }
    
    try:
        from datetime import datetime
        health_results["timestamp"] = datetime.now().isoformat()
        
        # Check database
        from app.core.database import check_database_health
        health_results["database"] = check_database_health()
        
        # Check directories
        settings = get_settings()
        required_dirs = [
            settings.UPLOAD_PATH,
            settings.OUTPUT_PATH,
            settings.presentation.template_directory
        ]
        
        missing_dirs = [d for d in required_dirs if not Path(d).exists()]
        health_results["directories"] = {
            "status": "healthy" if not missing_dirs else "unhealthy",
            "missing_directories": missing_dirs,
            "required_directories": required_dirs
        }
        
        # Check AI service
        try:
            from app.services.ai_enhancer import AIEnhancerService
            ai_service = AIEnhancerService()
            health_results["ai_service"] = await ai_service.health_check()
        except Exception as e:
            health_results["ai_service"] = {
                "status": "unhealthy",
                "error": str(e)
            }
        
        # Check templates
        with SessionLocal() as db:
            template_count = db.query(PresentationTemplate).count()
            health_results["templates"]["count"] = template_count
        
        # Determine overall status
        unhealthy_services = [
            service for service_name, service in health_results.items()
            if isinstance(service, dict) and service.get("status") == "unhealthy"
        ]
        
        if unhealthy_services:
            health_results["overall_status"] = "degraded"
        
    except Exception as e:
        health_results["overall_status"] = "unhealthy"
        health_results["startup_error"] = str(e)
        logger.error(f"Startup health check failed: {e}")
    
    return health_results