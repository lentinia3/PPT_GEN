"""
PowerPoint Presentation Generation Service

Enhanced service class that migrates and extends the existing PowerPoint
automation logic with modern FastAPI integration, error handling,
and performance optimizations.
"""

import os
import asyncio
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Any, Optional, Union, Tuple
from dataclasses import dataclass
from io import BytesIO
import hashlib
import json

import pandas as pd
import numpy as np
from PIL import Image
import aiofiles
from fastapi import HTTPException
from sqlalchemy.orm import Session

# PowerPoint libraries
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

# Chart generation
import matplotlib.pyplot as plt
import seaborn as sns
from matplotlib.backends.backend_agg import FigureCanvasAgg

from app.core.config import get_settings
from app.models.presentation import (
    PresentationTemplate, Presentation as PresentationModel,
    PresentationChart, GenerationJob, DataSource,
    GenerationStatus, ChartType
)
from app.schemas.presentation import (
    PresentationCreate, BatchGenerationRequest,
    ChartConfig, SlideMapping
)
from app.services.ai_enhancer import AIEnhancerService
from app.utils.logging import (
    logger, log_function_call, log_presentation_generation,
    log_error_with_context
)


@dataclass
class GenerationResult:
    """Result of a presentation generation operation"""
    success: bool
    presentation_id: Optional[str] = None
    file_path: Optional[str] = None
    error_message: Optional[str] = None
    generation_time: Optional[float] = None
    slides_count: Optional[int] = None
    charts_count: Optional[int] = None


class ChartGenerator:
    """Enhanced chart generation with AI integration and performance optimizations"""
    
    def __init__(self, output_dir: str, ai_service: AIEnhancerService):
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.ai_service = ai_service
        
        # Setup matplotlib for server environments
        plt.style.use('seaborn-v0_8')
        plt.rcParams.update({
            'font.size': 10,
            'axes.titlesize': 12,
            'axes.labelsize': 10,
            'xtick.labelsize': 9,
            'ytick.labelsize': 9,
            'legend.fontsize': 9,
            'figure.dpi': 300,
            'savefig.bbox': 'tight',
            'savefig.transparent': True
        })
    
    async def create_chart(
        self, 
        data: pd.DataFrame, 
        chart_config: ChartConfig,
        slide_index: int = 0,
        ai_enhance: bool = True
    ) -> Tuple[str, Dict[str, Any]]:
        """
        Create a chart with AI enhancement and optimization
        
        Args:
            data: DataFrame with chart data
            chart_config: Chart configuration
            slide_index: Slide index for unique naming
            ai_enhance: Whether to use AI for title enhancement
            
        Returns:
            Tuple of (file_path, chart_metadata)
        """
        start_time = time.time()
        
        try:
            # Generate AI-enhanced title if needed
            title = chart_config.title
            if ai_enhance and not title:
                title = await self.ai_service.enhance_chart_title(
                    data.to_dict(),
                    chart_config.context or "Data visualization"
                )
            
            # Create chart
            fig, ax = plt.subplots(figsize=(10, 6))
            chart_type = chart_config.chart_type.value
            
            if chart_type == "bar":
                bars = ax.bar(data.index, data.iloc[:, 0].values)
                if chart_config.highlight_point is not None:
                    try:
                        highlight_idx = int(chart_config.highlight_point)
                        if 0 <= highlight_idx < len(bars):
                            bars[highlight_idx].set_color('#FF6B6B')
                    except (ValueError, IndexError):
                        pass
                        
            elif chart_type == "line":
                ax.plot(data.index, data.iloc[:, 0].values, marker='o', linewidth=2, markersize=6)
                if chart_config.highlight_point is not None:
                    try:
                        highlight_idx = int(chart_config.highlight_point)
                        ax.axvline(x=highlight_idx, color='red', linestyle='--', alpha=0.7)
                    except (ValueError, IndexError):
                        pass
                        
            elif chart_type == "pie":
                ax.pie(data.iloc[:, 0].values, labels=data.index, autopct='%1.1f%%', startangle=90)
                
            elif chart_type == "scatter":
                if len(data.columns) >= 2:
                    ax.scatter(data.iloc[:, 0], data.iloc[:, 1], s=100, alpha=0.6)
                else:
                    raise ValueError("Scatter plot requires at least 2 data columns")
                    
            elif chart_type == "heatmap":
                sns.heatmap(data.select_dtypes(include=[np.number]), annot=True, fmt='.1f', cmap='RdYlBu_r', ax=ax)
                
            else:
                raise ValueError(f"Unsupported chart type: {chart_type}")
            
            # Apply styling
            ax.set_title(title or "Chart", fontsize=14, fontweight='bold', pad=20)
            ax.spines['top'].set_visible(False)
            ax.spines['right'].set_visible(False)
            
            # Apply custom styling if provided
            if chart_config.styling:
                self._apply_custom_styling(ax, chart_config.styling)
            
            plt.tight_layout()
            
            # Generate unique filename
            timestamp = int(time.time())
            filename = f"chart_{slide_index}_{timestamp}.png"
            file_path = self.output_dir / filename
            
            # Save chart
            plt.savefig(str(file_path), format='png', bbox_inches='tight', dpi=300)
            plt.close(fig)
            
            generation_time = time.time() - start_time
            
            # Chart metadata
            metadata = {
                "file_path": str(file_path),
                "title": title,
                "chart_type": chart_type,
                "data_columns": list(data.columns),
                "generation_time": generation_time,
                "file_size": file_path.stat().st_size if file_path.exists() else 0,
                "ai_enhanced": ai_enhance and not chart_config.title
            }
            
            logger.info(f"Chart created: {filename} in {generation_time:.2f}s")
            return str(file_path), metadata
            
        except Exception as e:
            plt.close('all')  # Clean up any open figures
            error_msg = f"Failed to create chart: {str(e)}"
            log_error_with_context(e, {"chart_config": chart_config.dict()})
            raise HTTPException(status_code=500, detail=error_msg)
    
    def _apply_custom_styling(self, ax, styling: Dict[str, Any]):
        """Apply custom styling options to chart"""
        if "color_palette" in styling:
            # Apply color palette
            pass
        if "grid" in styling:
            ax.grid(styling["grid"])
        if "xlabel" in styling:
            ax.set_xlabel(styling["xlabel"])
        if "ylabel" in styling:
            ax.set_ylabel(styling["ylabel"])


class PresentationGeneratorService:
    """
    Main presentation generation service
    
    Handles template-based presentation generation with AI enhancement,
    batch processing, and comprehensive error handling.
    """
    
    def __init__(self, db_session: Optional[Session] = None):
        self.settings = get_settings()
        self.output_dir = Path(self.settings.presentation.output_directory)
        self.template_dir = Path(self.settings.presentation.template_directory)
        self.output_dir.mkdir(parents=True, exist_ok=True)
        
        # Initialize services
        self.ai_service = AIEnhancerService()
        self.chart_generator = ChartGenerator(
            self.settings.presentation.chart_output_directory,
            self.ai_service
        )
        
        # Database session (will be injected in endpoints)
        self._db_session = db_session
        
        # Template cache
        self._template_cache: Dict[str, PresentationTemplate] = {}
        
        logger.info("PresentationGeneratorService initialized")
    
    def set_db_session(self, db_session: Session):
        """Set database session for operations"""
        self._db_session = db_session
    
    async def generate_single_presentation(
        self,
        request: PresentationCreate,
        data_row: Optional[Dict[str, Any]] = None
    ) -> GenerationResult:
        """
        Generate a single presentation from template and data
        
        Args:
            request: Presentation creation request
            data_row: Optional data row for template population
            
        Returns:
            GenerationResult with success/failure information
        """
        start_time = time.time()
        log_function_call("generate_single_presentation", template_id=request.template_id)
        
        try:
            # Get template
            template = await self._get_template(request.template_id)
            if not template:
                raise HTTPException(status_code=404, detail="Template not found")
            
            # Prepare data
            if data_row:
                presentation_data = data_row
            elif request.custom_data:
                presentation_data = request.custom_data
            else:
                presentation_data = {}
            
            # Generate AI insights if enabled
            if self.settings.ENABLE_AI_INSIGHTS and presentation_data:
                ai_insights = await self.ai_service.generate_insights(presentation_data)
                presentation_data.update(ai_insights)
            
            # Load PowerPoint template
            prs = Presentation(template.file_path)
            
            # Process slide mappings
            charts_generated = 0
            for slide_idx, mapping_config in enumerate(template.slide_mappings):
                if slide_idx >= len(prs.slides):
                    # Add new slide if needed
                    slide_layout = prs.slide_layouts[mapping_config["slide_layout"]]
                    slide = prs.slides.add_slide(slide_layout)
                else:
                    slide = prs.slides[slide_idx]
                
                # Convert dict to SlideMapping for processing
                slide_mapping = SlideMapping(**mapping_config)
                
                # Update slide content
                await self._update_slide_content(
                    slide, slide_mapping, presentation_data, slide_idx
                )
                
                # Count charts
                charts_generated += len(slide_mapping.chart_mappings)
            
            # Generate output filename
            timestamp = int(time.time())
            filename = f"{request.title.replace(' ', '_')}_{timestamp}.pptx"
            output_path = self.output_dir / filename
            
            # Save presentation
            prs.save(str(output_path))
            
            # Calculate file size and hash
            file_size = output_path.stat().st_size
            file_hash = self._calculate_file_hash(output_path)
            
            generation_time = time.time() - start_time
            
            # Create database record if session available
            presentation_id = None
            if self._db_session:
                presentation_record = PresentationModel(
                    title=request.title,
                    description=request.description,
                    template_id=request.template_id,
                    file_path=str(output_path),
                    file_size=file_size,
                    file_hash=file_hash,
                    slide_count=len(prs.slides),
                    chart_count=charts_generated,
                    ai_insights=presentation_data.get("ai_insights"),
                    ai_summary=presentation_data.get("summary"),
                    ai_recommendations=presentation_data.get("recommendations", []),
                    data_source=request.data_source,
                    generation_time=generation_time
                )
                
                self._db_session.add(presentation_record)
                self._db_session.commit()
                presentation_id = presentation_record.id
            
            log_presentation_generation(
                template.name, len(prs.slides), charts_generated, generation_time
            )
            
            return GenerationResult(
                success=True,
                presentation_id=presentation_id,
                file_path=str(output_path),
                generation_time=generation_time,
                slides_count=len(prs.slides),
                charts_count=charts_generated
            )
            
        except Exception as e:
            error_msg = f"Failed to generate presentation: {str(e)}"
            log_error_with_context(e, {"request": request.dict()})
            return GenerationResult(
                success=False,
                error_message=error_msg,
                generation_time=time.time() - start_time
            )
    
    async def generate_batch_presentations(
        self,
        request: BatchGenerationRequest
    ) -> List[GenerationResult]:
        """
        Generate multiple presentations from data source
        
        Args:
            request: Batch generation request
            
        Returns:
            List of GenerationResult for each presentation
        """
        log_function_call("generate_batch_presentations", 
                         template_id=request.template_id,
                         data_source=request.data_source)
        
        try:
            # Load data source
            df = await self._load_data_source(request.data_source)
            
            # Limit number of presentations
            max_rows = min(len(df), request.max_presentations or 100)
            df = df.head(max_rows)
            
            # Create generation job if database available
            job_id = None
            if self._db_session:
                job = GenerationJob(
                    job_type="batch",
                    template_id=request.template_id,
                    input_data=request.dict(),
                    total_items=len(df),
                    status=GenerationStatus.IN_PROGRESS,
                    started_at=datetime.now(timezone.utc)
                )
                self._db_session.add(job)
                self._db_session.commit()
                job_id = job.id
            
            results = []
            
            # Process each row with concurrency control
            semaphore = asyncio.Semaphore(self.settings.MAX_CONCURRENT_GENERATIONS)
            
            async def process_row(idx: int, row: pd.Series) -> GenerationResult:
                async with semaphore:
                    # Create presentation request
                    title = f"{request.output_prefix}_{idx + 1}"
                    if 'title' in row and pd.notna(row['title']):
                        title = str(row['title'])
                    
                    pres_request = PresentationCreate(
                        title=title,
                        description=f"Generated from batch job {job_id}",
                        template_id=request.template_id,
                        data_source=request.data_source
                    )
                    
                    # Generate presentation
                    result = await self.generate_single_presentation(
                        pres_request, 
                        row.to_dict()
                    )
                    
                    # Update job progress if available
                    if self._db_session and job_id:
                        job = self._db_session.query(GenerationJob).filter_by(id=job_id).first()
                        if job:
                            if result.success:
                                job.completed_items += 1
                            else:
                                job.failed_items += 1
                            self._db_session.commit()
                    
                    return result
            
            # Execute batch generation
            tasks = [process_row(idx, row) for idx, row in df.iterrows()]
            results = await asyncio.gather(*tasks, return_exceptions=True)
            
            # Process results and handle exceptions
            final_results = []
            for i, result in enumerate(results):
                if isinstance(result, Exception):
                    final_results.append(GenerationResult(
                        success=False,
                        error_message=str(result)
                    ))
                else:
                    final_results.append(result)
            
            # Update job status
            if self._db_session and job_id:
                job = self._db_session.query(GenerationJob).filter_by(id=job_id).first()
                if job:
                    job.status = GenerationStatus.COMPLETED
                    job.completed_at = datetime.now(timezone.utc)
                    job.output_files = [r.file_path for r in final_results if r.success and r.file_path]
                    total_time = (job.completed_at - job.started_at).total_seconds()
                    job.total_duration = total_time
                    self._db_session.commit()
            
            logger.info(f"Batch generation completed: {len([r for r in final_results if r.success])} successful")
            return final_results
            
        except Exception as e:
            error_msg = f"Batch generation failed: {str(e)}"
            log_error_with_context(e, {"request": request.dict()})
            
            # Update job status on failure
            if self._db_session and job_id:
                job = self._db_session.query(GenerationJob).filter_by(id=job_id).first()
                if job:
                    job.status = GenerationStatus.FAILED
                    job.error_message = error_msg
                    job.completed_at = datetime.now(timezone.utc)
                    self._db_session.commit()
            
            raise HTTPException(status_code=500, detail=error_msg)
    
    async def generate_from_prompt(
        self,
        prompt: str,
        data_source: Optional[str] = None,
        template_preference: Optional[str] = None
    ) -> GenerationResult:
        """
        Generate presentation from natural language prompt
        
        Args:
            prompt: Natural language description
            data_source: Optional data source
            template_preference: Preferred template type
            
        Returns:
            GenerationResult
        """
        if not self.settings.ENABLE_CONVERSATIONAL_API:
            raise HTTPException(
                status_code=403, 
                detail="Conversational API is disabled"
            )
        
        log_function_call("generate_from_prompt", prompt_preview=prompt[:100])
        
        try:
            # Parse prompt to extract requirements
            parsed_request = await self.ai_service.parse_generation_request(prompt)
            
            # Select appropriate template
            template_id = await self._select_template_for_prompt(
                parsed_request, template_preference
            )
            
            # Load data if specified
            data_row = None
            if data_source:
                df = await self._load_data_source(data_source)
                # Use first row or find matching row based on parsed request
                data_row = self._find_matching_data_row(df, parsed_request)
            
            # Create presentation request
            title = parsed_request.get("title", "AI Generated Presentation")
            request = PresentationCreate(
                title=title,
                description=f"Generated from prompt: {prompt[:100]}...",
                template_id=template_id,
                data_source=data_source
            )
            
            # Generate presentation
            result = await self.generate_single_presentation(request, data_row)
            
            # Store prompt in database record
            if result.success and self._db_session and result.presentation_id:
                presentation = self._db_session.query(PresentationModel).filter_by(
                    id=result.presentation_id
                ).first()
                if presentation:
                    presentation.generated_from_prompt = prompt
                    self._db_session.commit()
            
            return result
            
        except Exception as e:
            error_msg = f"Conversational generation failed: {str(e)}"
            log_error_with_context(e, {"prompt": prompt})
            return GenerationResult(
                success=False,
                error_message=error_msg
            )
    
    async def _update_slide_content(
        self,
        slide,
        mapping: SlideMapping,
        data: Dict[str, Any],
        slide_index: int
    ):
        """Update slide content based on mapping configuration"""
        
        # Update text placeholders
        for placeholder in slide.placeholders:
            if placeholder.name in mapping.text_mappings:
                column_name = mapping.text_mappings[placeholder.name]
                if column_name in data:
                    placeholder.text = str(data[column_name])
        
        # Generate and insert charts
        for chart_name, chart_config_dict in mapping.chart_mappings.items():
            try:
                # Convert dict to ChartConfig
                chart_config = ChartConfig(**chart_config_dict)
                
                # Prepare chart data
                chart_data = {}
                for col in chart_config.data_columns:
                    if col in data:
                        chart_data[col] = [data[col]]
                
                if chart_data:
                    chart_df = pd.DataFrame(chart_data)
                    
                    # Generate chart
                    chart_path, chart_metadata = await self.chart_generator.create_chart(
                        chart_df, chart_config, slide_index
                    )
                    
                    # Add chart to slide
                    position = chart_config.position or {}
                    left = Inches(position.get('left', 1))
                    top = Inches(position.get('top', 2))
                    width = Inches(position.get('width', 8))
                    height = Inches(position.get('height', 4))
                    
                    slide.shapes.add_picture(chart_path, left, top, width, height)
                    
                    # Store chart metadata in database if available
                    if self._db_session:
                        # This would be handled in the presentation creation process
                        pass
                        
            except Exception as e:
                logger.error(f"Failed to create chart {chart_name}: {str(e)}")
                continue
        
        # Handle image mappings
        for placeholder_name, image_source in mapping.image_mappings.items():
            if image_source in data:
                image_path = data[image_source]
                if image_path and os.path.exists(image_path):
                    # Find and replace placeholder with image
                    for shape in slide.shapes:
                        if hasattr(shape, 'name') and shape.name == placeholder_name:
                            left = shape.left
                            top = shape.top
                            width = shape.width
                            height = shape.height
                            
                            slide.shapes.add_picture(image_path, left, top, width, height)
                            
                            # Remove original placeholder
                            sp = shape._element
                            sp.getparent().remove(sp)
                            break
        
        # Handle table mappings
        for table_name, columns in mapping.table_mappings.items():
            # Create table with data
            table_data = []
            for col in columns:
                if col in data:
                    table_data.append([col, str(data[col])])
            
            if table_data:
                # Add table to slide
                rows = len(table_data) + 1  # +1 for header
                cols = 2
                left = Inches(1)
                top = Inches(3)
                width = Inches(8)
                height = Inches(0.5 * rows)
                
                table = slide.shapes.add_table(rows, cols, left, top, width, height).table
                
                # Header row
                table.cell(0, 0).text = "Metric"
                table.cell(0, 1).text = "Value"
                
                # Data rows
                for i, (metric, value) in enumerate(table_data):
                    table.cell(i + 1, 0).text = metric
                    table.cell(i + 1, 1).text = value
    
    async def _get_template(self, template_id: str) -> Optional[PresentationTemplate]:
        """Get template from cache or database"""
        if template_id in self._template_cache:
            return self._template_cache[template_id]
        
        if self._db_session:
            template = self._db_session.query(PresentationTemplate).filter_by(
                id=template_id, is_active=True
            ).first()
            
            if template:
                self._template_cache[template_id] = template
                return template
        
        return None
    
    async def _load_data_source(self, data_source: str) -> pd.DataFrame:
        """Load data from various source formats"""
        file_path = Path(data_source)
        
        if not file_path.exists():
            raise HTTPException(status_code=404, detail="Data source file not found")
        
        file_ext = file_path.suffix.lower()
        
        try:
            if file_ext == '.csv':
                return pd.read_csv(file_path)
            elif file_ext in ['.xlsx', '.xls']:
                return pd.read_excel(file_path)
            elif file_ext == '.json':
                return pd.read_json(file_path)
            else:
                raise HTTPException(
                    status_code=400, 
                    detail=f"Unsupported file format: {file_ext}"
                )
        except Exception as e:
            raise HTTPException(
                status_code=400,
                detail=f"Failed to load data source: {str(e)}"
            )
    
    async def _select_template_for_prompt(
        self, 
        parsed_request: Dict[str, Any], 
        preference: Optional[str]
    ) -> str:
        """Select appropriate template based on prompt analysis"""
        if preference and self._db_session:
            template = self._db_session.query(PresentationTemplate).filter_by(
                template_type=preference, is_active=True
            ).first()
            if template:
                return template.id
        
        # Default template selection logic
        if self._db_session:
            default_template = self._db_session.query(PresentationTemplate).filter_by(
                is_default=True, is_active=True
            ).first()
            if default_template:
                return default_template.id
        
        raise HTTPException(status_code=404, detail="No suitable template found")
    
    def _find_matching_data_row(
        self, 
        df: pd.DataFrame, 
        parsed_request: Dict[str, Any]
    ) -> Optional[Dict[str, Any]]:
        """Find data row that matches parsed request"""
        # Simple matching - in production this would be more sophisticated
        if not df.empty:
            return df.iloc[0].to_dict()
        return None
    
    def _calculate_file_hash(self, file_path: Path) -> str:
        """Calculate SHA-256 hash of file"""
        hash_sha256 = hashlib.sha256()
        with open(file_path, "rb") as f:
            for chunk in iter(lambda: f.read(4096), b""):
                hash_sha256.update(chunk)
        return hash_sha256.hexdigest()
    
    async def cleanup_old_files(self, max_age_days: int = 7):
        """Clean up old generated files"""
        import time
        current_time = time.time()
        max_age_seconds = max_age_days * 24 * 60 * 60
        
        for file_path in self.output_dir.glob("*.pptx"):
            if current_time - file_path.stat().st_mtime > max_age_seconds:
                try:
                    file_path.unlink()
                    logger.info(f"Cleaned up old file: {file_path}")
                except Exception as e:
                    logger.error(f"Failed to cleanup file {file_path}: {e}")
    
    def health_check(self) -> Dict[str, Any]:
        """Perform health check of the service"""
        return {
            "status": "healthy",
            "output_directory_exists": self.output_dir.exists(),
            "template_directory_exists": self.template_dir.exists(),
            "ai_service_available": self.ai_service is not None,
            "settings_loaded": self.settings is not None
        }