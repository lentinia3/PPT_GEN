"""
PowerPoint Generator Backend API

FastAPI application for automated PowerPoint presentation generation
with AI-powered content enhancement, intelligent chart selection, and
conversational interface capabilities.
"""

from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
import time
import logging
from contextlib import asynccontextmanager
from typing import Dict, Any
import os

from app.api.v1.api import api_router
from app.core.config import get_settings
from app.core.startup import initialize_application, health_startup_check
from app.utils.logging import setup_logging

# Setup logging
logger = setup_logging()
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan manager for startup and shutdown events
    """
    # Startup
    logger.info("Starting PowerPoint Generator Backend...")
    logger.info(f"Environment: {settings.ENVIRONMENT}")
    logger.info(f"Debug mode: {settings.DEBUG}")
    
    try:
        # Initialize application (database, directories, etc.)
        init_results = await initialize_application()
        logger.info(f"Application initialization: {init_results}")
        
        # Perform health check
        health_results = await health_startup_check()
        logger.info(f"Startup health check: {health_results['overall_status']}")
        
        if health_results["overall_status"] == "unhealthy":
            logger.error("Application failed health check on startup")
            # In production, you might want to exit here
            # raise Exception("Application unhealthy")
        
        yield
        
    except Exception as e:
        logger.error(f"Failed to initialize application: {e}")
        raise
    
    # Shutdown
    logger.info("Shutting down PowerPoint Generator Backend...")


# Create FastAPI application
app = FastAPI(
    title="PowerPoint Generator API",
    description="""
    Enterprise PowerPoint Generation API with AI-powered features:
    
    - **AI-Powered Content Generation**: Automatically generate insights and narratives from data
    - **Intelligent Chart Selection**: AI recommends optimal visualizations
    - **Dynamic Slide Layouts**: Adaptive layouts based on content
    - **Conversational Interface**: Natural language presentation requests
    - **Template Management**: Flexible template system with brand customization
    - **Batch Processing**: Generate multiple presentations from datasets
    """,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Security and CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=settings.ALLOWED_HOSTS
)


# Request timing middleware
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    """Add processing time header to responses"""
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response


# Request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    """Log all incoming requests"""
    start_time = time.time()
    
    # Log request
    client_ip = request.client.host if request.client else "unknown"
    logger.info(
        f"Request: {request.method} {request.url} from {client_ip}"
    )
    
    try:
        response = await call_next(request)
        process_time = time.time() - start_time
        
        # Log response
        logger.info(
            f"Response: {response.status_code} in {process_time:.3f}s"
        )
        
        return response
        
    except Exception as e:
        process_time = time.time() - start_time
        logger.error(
            f"Request failed: {request.method} {request.url} "
            f"in {process_time:.3f}s - Error: {str(e)}"
        )
        raise


# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Handle uncaught exceptions"""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    
    if settings.DEBUG:
        return JSONResponse(
            status_code=500,
            content={
                "error": "Internal server error",
                "detail": str(exc),
                "type": type(exc).__name__
            }
        )
    else:
        return JSONResponse(
            status_code=500,
            content={"error": "Internal server error"}
        )


# Health check endpoint
@app.get("/health")
async def health_check() -> Dict[str, Any]:
    """
    Health check endpoint for load balancers and monitoring
    """
    return {
        "status": "healthy",
        "timestamp": time.time(),
        "version": "1.0.0",
        "environment": settings.ENVIRONMENT
    }


# API status endpoint
@app.get("/api/status")
async def api_status() -> Dict[str, Any]:
    """
    API status with service health checks
    """
    status = {
        "api": "online",
        "timestamp": time.time(),
        "services": {}
    }
    
    # Check AI service
    try:
        from app.services.ai_enhancer import AIEnhancerService
        ai_service = AIEnhancerService()
        await ai_service.health_check()
        status["services"]["ai_enhancer"] = "healthy"
    except Exception as e:
        status["services"]["ai_enhancer"] = f"unhealthy: {str(e)}"
        logger.error(f"AI service health check failed: {e}")
    
    # Check presentation service
    try:
        from app.services.presentation_generator import PresentationGeneratorService
        generator_service = PresentationGeneratorService()
        status["services"]["presentation_generator"] = "healthy"
    except Exception as e:
        status["services"]["presentation_generator"] = f"unhealthy: {str(e)}"
        logger.error(f"Presentation service health check failed: {e}")
    
    return status


# Mount static files for charts and assets
if os.path.exists("app/static"):
    app.mount("/static", StaticFiles(directory="app/static"), name="static")


# Include API routers
app.include_router(api_router, prefix="/api/v1")


# Root endpoint
@app.get("/")
async def root() -> Dict[str, Any]:
    """
    Root endpoint with API information
    """
    return {
        "message": "PowerPoint Generator API",
        "version": "1.0.0",
        "docs_url": "/docs",
        "health_url": "/health",
        "status_url": "/api/status"
    }


if __name__ == "__main__":
    import uvicorn
    
    # Run development server
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        access_log=True,
        log_level="info" if not settings.DEBUG else "debug"
    )