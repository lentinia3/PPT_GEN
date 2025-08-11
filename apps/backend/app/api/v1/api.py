"""
API V1 Router Configuration

Aggregates all API endpoints and configures the main API router
for version 1 of the PowerPoint Generator API.
"""

from fastapi import APIRouter

from app.api.v1.endpoints import presentations, templates, analytics

api_router = APIRouter()

# Include endpoint routers
api_router.include_router(
    presentations.router,
    prefix="/presentations",
    tags=["Presentations"]
)

api_router.include_router(
    templates.router,
    prefix="/templates", 
    tags=["Templates"]
)

api_router.include_router(
    analytics.router,
    prefix="/analytics",
    tags=["Analytics"]
)