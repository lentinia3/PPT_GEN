"""
Configuration management for PowerPoint Generator API

Handles environment variables, application settings, and service configurations
using Pydantic Settings for validation and type safety.
"""

from functools import lru_cache
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from pydantic_settings import BaseSettings, SettingsConfigDict
import os


class DatabaseConfig(BaseModel):
    """Database configuration settings"""
    url: str = Field(default="sqlite:///./presentations.db")
    echo: bool = Field(default=False)
    pool_size: int = Field(default=5)
    max_overflow: int = Field(default=10)
    pool_timeout: int = Field(default=30)


class AIConfig(BaseModel):
    """AI service configuration"""
    gemini_api_key: str = Field(..., description="Google Gemini API key")
    max_tokens: int = Field(default=4096)
    temperature: float = Field(default=0.7)
    timeout: int = Field(default=30)
    rate_limit_requests: int = Field(default=60)
    rate_limit_window: int = Field(default=60)


class PresentationConfig(BaseModel):
    """Presentation generation settings"""
    output_directory: str = Field(default="generated_presentations")
    template_directory: str = Field(default="app/templates")
    chart_output_directory: str = Field(default="app/static/charts")
    max_slides_per_presentation: int = Field(default=50)
    max_charts_per_slide: int = Field(default=3)
    default_chart_width: float = Field(default=8.0)
    default_chart_height: float = Field(default=5.0)
    supported_data_formats: List[str] = Field(default=["csv", "xlsx", "json"])
    max_file_size_mb: int = Field(default=100)


class CacheConfig(BaseModel):
    """Caching configuration"""
    redis_url: Optional[str] = Field(default=None)
    ttl_seconds: int = Field(default=3600)
    max_memory_cache_size: int = Field(default=1000)
    enable_ai_response_cache: bool = Field(default=True)
    enable_chart_cache: bool = Field(default=True)


class SecurityConfig(BaseModel):
    """Security configuration"""
    secret_key: str = Field(..., min_length=32)
    algorithm: str = Field(default="HS256")
    access_token_expire_minutes: int = Field(default=30)
    refresh_token_expire_days: int = Field(default=7)
    max_request_size: int = Field(default=100 * 1024 * 1024)  # 100MB
    allowed_upload_extensions: List[str] = Field(
        default=[".csv", ".xlsx", ".pptx", ".png", ".jpg", ".jpeg"]
    )


class LoggingConfig(BaseModel):
    """Logging configuration"""
    level: str = Field(default="INFO")
    format: str = Field(
        default="{time:YYYY-MM-DD HH:mm:ss} | {level} | {name}:{function}:{line} - {message}"
    )
    file_path: Optional[str] = Field(default=None)
    rotation: str = Field(default="1 day")
    retention: str = Field(default="7 days")
    max_file_size: str = Field(default="10 MB")


class Settings(BaseSettings):
    """
    Main application settings with environment variable support
    """
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="forbid"
    )

    # Application settings
    APP_NAME: str = Field(default="PowerPoint Generator API")
    VERSION: str = Field(default="1.0.0")
    ENVIRONMENT: str = Field(default="development")
    DEBUG: bool = Field(default=True)
    HOST: str = Field(default="0.0.0.0")
    PORT: int = Field(default=8000)

    # CORS and security
    ALLOWED_ORIGINS: List[str] = Field(
        default=["http://localhost:3000", "http://localhost:8080"]
    )
    ALLOWED_HOSTS: List[str] = Field(default=["*"])

    # Service configurations
    database: DatabaseConfig = Field(default_factory=DatabaseConfig)
    ai: AIConfig = Field(default_factory=lambda: AIConfig(
        gemini_api_key=os.getenv("GEMINI_API_KEY", "")
    ))
    presentation: PresentationConfig = Field(default_factory=PresentationConfig)
    cache: CacheConfig = Field(default_factory=CacheConfig)
    security: SecurityConfig = Field(default_factory=lambda: SecurityConfig(
        secret_key=os.getenv("SECRET_KEY", "your-secret-key-change-this-in-production-minimum-32-characters")
    ))
    logging: LoggingConfig = Field(default_factory=LoggingConfig)

    # Feature flags
    ENABLE_AI_INSIGHTS: bool = Field(default=True)
    ENABLE_CHART_RECOMMENDATIONS: bool = Field(default=True)
    ENABLE_DYNAMIC_LAYOUTS: bool = Field(default=True)
    ENABLE_CONVERSATIONAL_API: bool = Field(default=True)
    ENABLE_BATCH_PROCESSING: bool = Field(default=True)
    ENABLE_TEMPLATE_CUSTOMIZATION: bool = Field(default=True)

    # Performance settings
    MAX_CONCURRENT_GENERATIONS: int = Field(default=5)
    MAX_BATCH_SIZE: int = Field(default=100)
    CHART_GENERATION_TIMEOUT: int = Field(default=30)
    AI_REQUEST_TIMEOUT: int = Field(default=60)

    # Storage settings
    UPLOAD_PATH: str = Field(default="uploads")
    OUTPUT_PATH: str = Field(default="outputs")
    TEMP_PATH: str = Field(default="temp")

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self._ensure_directories()

    def _ensure_directories(self):
        """Ensure required directories exist"""
        directories = [
            self.UPLOAD_PATH,
            self.OUTPUT_PATH,
            self.TEMP_PATH,
            self.presentation.output_directory,
            self.presentation.template_directory,
            self.presentation.chart_output_directory,
        ]
        
        for directory in directories:
            os.makedirs(directory, exist_ok=True)

    @property
    def database_url(self) -> str:
        """Get database URL with environment variable fallback"""
        return os.getenv("DATABASE_URL", self.database.url)

    @property
    def redis_url(self) -> Optional[str]:
        """Get Redis URL with environment variable fallback"""
        return os.getenv("REDIS_URL", self.cache.redis_url)

    def get_ai_config(self) -> Dict[str, Any]:
        """Get AI configuration as dictionary"""
        return {
            "api_key": self.ai.gemini_api_key,
            "max_tokens": self.ai.max_tokens,
            "temperature": self.ai.temperature,
            "timeout": self.ai.timeout,
        }

    def get_presentation_config(self) -> Dict[str, Any]:
        """Get presentation configuration as dictionary"""
        return {
            "output_dir": self.presentation.output_directory,
            "template_dir": self.presentation.template_directory,
            "chart_dir": self.presentation.chart_output_directory,
            "max_slides": self.presentation.max_slides_per_presentation,
            "chart_dimensions": {
                "width": self.presentation.default_chart_width,
                "height": self.presentation.default_chart_height,
            },
        }

    def is_production(self) -> bool:
        """Check if running in production environment"""
        return self.ENVIRONMENT.lower() == "production"

    def is_development(self) -> bool:
        """Check if running in development environment"""
        return self.ENVIRONMENT.lower() == "development"

    def is_testing(self) -> bool:
        """Check if running in testing environment"""
        return self.ENVIRONMENT.lower() == "testing"


@lru_cache()
def get_settings() -> Settings:
    """
    Get cached settings instance
    
    Uses LRU cache to ensure settings are loaded only once
    and reused throughout the application lifecycle.
    """
    return Settings()


# Convenience functions for common configuration access
def get_database_url() -> str:
    """Get database URL"""
    return get_settings().database_url


def get_ai_config() -> Dict[str, Any]:
    """Get AI configuration"""
    return get_settings().get_ai_config()


def get_presentation_config() -> Dict[str, Any]:
    """Get presentation configuration"""
    return get_settings().get_presentation_config()


def is_feature_enabled(feature_name: str) -> bool:
    """
    Check if a feature flag is enabled
    
    Args:
        feature_name: Name of the feature flag (without ENABLE_ prefix)
    
    Returns:
        bool: True if feature is enabled
    """
    settings = get_settings()
    flag_name = f"ENABLE_{feature_name.upper()}"
    return getattr(settings, flag_name, False)