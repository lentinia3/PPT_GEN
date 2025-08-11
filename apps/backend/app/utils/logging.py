"""
Logging utilities for PowerPoint Generator API

Provides structured logging setup with file rotation, 
JSON formatting for production, and request tracking.
"""

import logging
import sys
from pathlib import Path
from typing import Optional
import json
from datetime import datetime

from loguru import logger
from app.core.config import get_settings


class JSONFormatter(logging.Formatter):
    """JSON formatter for structured logging"""
    
    def format(self, record: logging.LogRecord) -> str:
        log_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
            "module": record.module,
            "function": record.funcName,
            "line": record.lineno,
        }
        
        # Add exception info if present
        if record.exc_info:
            log_entry["exception"] = self.formatException(record.exc_info)
        
        # Add extra fields
        if hasattr(record, "request_id"):
            log_entry["request_id"] = record.request_id
        
        if hasattr(record, "user_id"):
            log_entry["user_id"] = record.user_id
        
        if hasattr(record, "duration"):
            log_entry["duration"] = record.duration
        
        return json.dumps(log_entry)


def setup_logging() -> logger:
    """
    Setup application logging configuration
    
    Returns:
        loguru.Logger: Configured logger instance
    """
    settings = get_settings()
    
    # Remove default handler
    logger.remove()
    
    # Console handler
    if settings.is_development():
        # Pretty console logging for development
        logger.add(
            sys.stderr,
            level=settings.logging.level,
            format=settings.logging.format,
            colorize=True,
            backtrace=True,
            diagnose=True,
        )
    else:
        # JSON logging for production
        logger.add(
            sys.stderr,
            level=settings.logging.level,
            format="{time:YYYY-MM-DD HH:mm:ss.SSS} | {level} | {name}:{function}:{line} - {message}",
            serialize=True,  # Output as JSON
        )
    
    # File handler if configured
    if settings.logging.file_path:
        log_file = Path(settings.logging.file_path)
        log_file.parent.mkdir(parents=True, exist_ok=True)
        
        logger.add(
            log_file,
            level=settings.logging.level,
            format=settings.logging.format,
            rotation=settings.logging.rotation,
            retention=settings.logging.retention,
            compression="gz",
            serialize=settings.is_production(),
        )
    
    # Configure specific loggers
    configure_external_loggers()
    
    return logger


def configure_external_loggers():
    """Configure logging levels for external libraries"""
    
    # Reduce verbosity of external libraries
    logging.getLogger("uvicorn.access").setLevel(logging.WARNING)
    logging.getLogger("httpx").setLevel(logging.WARNING)
    logging.getLogger("asyncio").setLevel(logging.WARNING)
    logging.getLogger("matplotlib").setLevel(logging.WARNING)
    logging.getLogger("PIL").setLevel(logging.WARNING)
    
    # Keep important loggers visible
    logging.getLogger("sqlalchemy.engine").setLevel(logging.INFO)
    logging.getLogger("fastapi").setLevel(logging.INFO)


class RequestLogger:
    """Context manager for request-specific logging"""
    
    def __init__(self, request_id: str, user_id: Optional[str] = None):
        self.request_id = request_id
        self.user_id = user_id
        self.start_time = datetime.utcnow()
        self.logger = logger.bind(request_id=request_id, user_id=user_id)
    
    def __enter__(self):
        self.logger.info("Request started")
        return self.logger
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        duration = (datetime.utcnow() - self.start_time).total_seconds()
        
        if exc_type is None:
            self.logger.info(f"Request completed in {duration:.3f}s")
        else:
            self.logger.error(
                f"Request failed in {duration:.3f}s: {exc_type.__name__}: {exc_val}"
            )


def log_function_call(func_name: str, **kwargs):
    """Log function calls with parameters"""
    logger.debug(f"Calling {func_name}", extra={"function_args": kwargs})


def log_ai_request(prompt: str, model: str, tokens: int, duration: float):
    """Log AI API requests"""
    logger.info(
        f"AI request to {model}",
        extra={
            "model": model,
            "prompt_preview": prompt[:100] + "..." if len(prompt) > 100 else prompt,
            "tokens": tokens,
            "duration": duration,
        }
    )


def log_presentation_generation(
    template: str,
    slides_count: int,
    charts_count: int,
    duration: float
):
    """Log presentation generation events"""
    logger.info(
        f"Generated presentation: {slides_count} slides, {charts_count} charts",
        extra={
            "template": template,
            "slides_count": slides_count,
            "charts_count": charts_count,
            "generation_duration": duration,
        }
    )


def log_error_with_context(error: Exception, context: dict):
    """Log errors with additional context"""
    logger.error(
        f"Error occurred: {str(error)}",
        extra={
            "error_type": type(error).__name__,
            "context": context,
        }
    )