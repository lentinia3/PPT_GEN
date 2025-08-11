#!/usr/bin/env python3
"""
Simple FastAPI backend for PPT Generator testing
Run with: python simple_backend.py
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
from datetime import datetime

app = FastAPI(title="PPT Generator API", version="1.0.0")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5175", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Simple data models
class PresentationStatus(BaseModel):
    id: str
    title: str
    status: str
    thumbnailUrl: str
    createdAt: str
    updatedAt: str
    description: Optional[str] = None
    slideCount: Optional[int] = None

class PresentationsResponse(BaseModel):
    data: List[PresentationStatus]
    total: int
    page: int
    limit: int

# Mock data
sample_presentations = [
    {
        "id": "1",
        "title": "Q4 2024 Sales Report",
        "status": "completed",
        "thumbnailUrl": "https://via.placeholder.com/300x200/4F46E5/ffffff?text=Q4+Sales",
        "createdAt": "2024-01-15T10:00:00Z",
        "updatedAt": "2024-01-15T10:30:00Z",
        "description": "Quarterly sales performance analysis",
        "slideCount": 12
    },
    {
        "id": "2", 
        "title": "Marketing Campaign Results",
        "status": "completed",
        "thumbnailUrl": "https://via.placeholder.com/300x200/059669/ffffff?text=Marketing",
        "createdAt": "2024-01-14T15:00:00Z",
        "updatedAt": "2024-01-14T16:00:00Z",
        "description": "Digital marketing campaign performance",
        "slideCount": 8
    },
    {
        "id": "3",
        "title": "Product Launch Strategy", 
        "status": "processing",
        "thumbnailUrl": "https://via.placeholder.com/300x200/DC2626/ffffff?text=Product+Launch",
        "createdAt": "2024-01-16T09:00:00Z",
        "updatedAt": "2024-01-16T09:15:00Z",
        "description": "New product launch planning deck",
        "slideCount": 15
    }
]

@app.get("/")
async def root():
    return {"message": "PPT Generator API is running!", "status": "healthy"}

@app.get("/api/presentations")
async def get_presentations(
    page: int = 1,
    limit: int = 10,
    query: Optional[str] = None,
    status: Optional[str] = None
):
    """Get paginated presentations"""
    filtered_presentations = sample_presentations
    
    # Simple filtering
    if query:
        filtered_presentations = [
            p for p in filtered_presentations 
            if query.lower() in p["title"].lower()
        ]
    
    if status:
        filtered_presentations = [
            p for p in filtered_presentations
            if p["status"] == status
        ]
    
    return PresentationsResponse(
        data=filtered_presentations,
        total=len(filtered_presentations),
        page=page,
        limit=limit
    )

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "service": "ppt-generator-api"
    }

@app.post("/api/presentations")
async def create_presentation(request: dict):
    """Create a new presentation (placeholder)"""
    return {
        "id": f"new-{datetime.now().timestamp()}",
        "status": "created",
        "message": "Presentation creation started"
    }

if __name__ == "__main__":
    print("Starting PPT Generator API on http://localhost:8000")
    print("API docs available at http://localhost:8000/docs")
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        reload=False
    )