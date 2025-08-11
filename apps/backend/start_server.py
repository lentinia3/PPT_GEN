#!/usr/bin/env python3
"""
PowerPoint Generator Backend Server Starter

Development server startup script with proper configuration loading
and environment setup.
"""

import uvicorn
import os
import sys
from pathlib import Path

# Add app directory to Python path
app_dir = Path(__file__).parent
sys.path.insert(0, str(app_dir))

from app.core.config import get_settings

def main():
    """Start the development server"""
    settings = get_settings()
    
    # Print startup information
    print("=" * 60)
    print("🚀 PowerPoint Generator Backend API")
    print("=" * 60)
    print(f"Environment: {settings.ENVIRONMENT}")
    print(f"Debug Mode: {settings.DEBUG}")
    print(f"Host: {settings.HOST}")
    print(f"Port: {settings.PORT}")
    print(f"API Docs: http://{settings.HOST}:{settings.PORT}/docs")
    print(f"ReDoc: http://{settings.HOST}:{settings.PORT}/redoc")
    print("=" * 60)
    
    # Configuration warnings
    if not settings.ai.gemini_api_key or settings.ai.gemini_api_key == "your-gemini-api-key-here":
        print("⚠️  WARNING: Gemini API key not configured - AI features will not work")
        print("   Set GEMINI_API_KEY in your .env file")
        print()
    
    if settings.security.secret_key == "your-secret-key-change-this-in-production-minimum-32-characters":
        print("⚠️  WARNING: Using default secret key - change this in production")
        print()
    
    # Start server
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        access_log=True,
        log_level="debug" if settings.DEBUG else "info",
        reload_dirs=["app"] if settings.DEBUG else None,
        reload_excludes=["*.pyc", "*.pyo", "__pycache__"] if settings.DEBUG else None
    )

if __name__ == "__main__":
    main()