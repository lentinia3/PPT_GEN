# PowerPoint Generator Backend API

A comprehensive FastAPI backend for automated PowerPoint presentation generation with AI-powered features.

## Features

### 🚀 Core Functionality
- **Template-based Generation**: Generate presentations using customizable PowerPoint templates
- **Batch Processing**: Process multiple presentations from CSV/Excel data sources
- **File Management**: Upload, process, and manage data sources and templates

### 🤖 AI-Powered Enhancements
- **AI-Powered Narrative Generation**: Automatically generate insights and summaries from data
- **Intelligent Chart Selection**: AI recommends optimal visualization types
- **Dynamic Slide Layouts**: Adaptive layouts based on content analysis
- **Conversational Interface**: Natural language presentation requests

### 📊 Visualization & Charts
- **Smart Chart Generation**: Matplotlib/Seaborn-powered chart creation
- **Chart Type Support**: Bar, line, pie, scatter, heatmap, combo charts
- **AI-Enhanced Titles**: Compelling, insight-driven chart titles
- **Custom Styling**: Brand-consistent chart styling

### 🏗️ Architecture
- **FastAPI Framework**: High-performance async API
- **SQLAlchemy ORM**: Robust database management
- **Pydantic Validation**: Type-safe request/response handling
- **Modular Design**: Clean separation of concerns

## Quick Start

### Prerequisites
- Python 3.11+
- Google Gemini API key
- PowerPoint templates (optional - defaults provided)

### Installation

1. **Clone and navigate to backend**:
   ```bash
   cd apps/backend
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Set required environment variables**:
   ```bash
   # In .env file
   GEMINI_API_KEY="your-gemini-api-key"
   SECRET_KEY="your-secure-secret-key-32-chars-minimum"
   ```

5. **Start the development server**:
   ```bash
   python start_server.py
   ```

6. **Access the API**:
   - API Documentation: http://localhost:8000/docs
   - Alternative Docs: http://localhost:8000/redoc
   - Health Check: http://localhost:8000/health

## API Documentation

### Core Endpoints

#### Presentations
- `POST /api/v1/presentations/` - Generate single presentation
- `POST /api/v1/presentations/batch` - Generate batch presentations
- `POST /api/v1/presentations/conversational` - Generate from natural language
- `GET /api/v1/presentations/` - List presentations
- `GET /api/v1/presentations/{id}` - Get presentation details
- `GET /api/v1/presentations/{id}/download` - Download presentation file

#### Templates
- `POST /api/v1/templates/` - Upload and create template
- `GET /api/v1/templates/` - List available templates
- `GET /api/v1/templates/{id}` - Get template details
- `PUT /api/v1/templates/{id}` - Update template configuration
- `DELETE /api/v1/templates/{id}` - Delete template

#### AI Enhancement
- `POST /api/v1/presentations/ai/insights` - Generate AI insights from data
- `POST /api/v1/presentations/ai/chart-recommendations` - Get chart recommendations

### Example Usage

#### Generate Single Presentation
```python
import requests

# Create presentation
response = requests.post("http://localhost:8000/api/v1/presentations/", json={
    "title": "Q4 2024 Business Review",
    "description": "Quarterly business performance analysis",
    "template_id": "template-uuid",
    "custom_data": {
        "revenue": 1500000,
        "growth_rate": "15%",
        "key_metrics": ["Revenue up 15%", "New customers +200", "Market share 22%"]
    }
})

presentation_id = response.json()["data"]["presentation_id"]

# Download presentation
download_response = requests.get(f"http://localhost:8000/api/v1/presentations/{presentation_id}/download")
with open("business_review.pptx", "wb") as f:
    f.write(download_response.content)
```

#### Conversational Generation
```python
response = requests.post("http://localhost:8000/api/v1/presentations/conversational", json={
    "prompt": "Create a Q3 sales performance review for Acme Corp showing revenue growth and market expansion",
    "template_preference": "sales"
})
```

#### AI Insights Generation
```python
response = requests.post("http://localhost:8000/api/v1/presentations/ai/insights", json={
    "data": {
        "company_name": "Acme Corp",
        "revenue": 2500000,
        "yoy_growth": 18.5,
        "market_share": 15.2,
        "customer_count": 1250
    },
    "context": "Q3 2024 performance analysis"
})

insights = response.json()["data"]
print(insights["executive_summary"])
print(insights["key_insights"])
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Google Gemini AI API key | Required |
| `SECRET_KEY` | Application secret key | Required |
| `DATABASE_URL` | Database connection URL | sqlite:///./presentations.db |
| `DEBUG` | Enable debug mode | true |
| `HOST` | Server host | 0.0.0.0 |
| `PORT` | Server port | 8000 |

### Feature Flags

Control API features through environment variables:

| Feature | Variable | Description |
|---------|----------|-------------|
| AI Insights | `ENABLE_AI_INSIGHTS` | AI-powered data analysis |
| Chart Recommendations | `ENABLE_CHART_RECOMMENDATIONS` | AI chart type suggestions |
| Dynamic Layouts | `ENABLE_DYNAMIC_LAYOUTS` | Adaptive slide layouts |
| Conversational API | `ENABLE_CONVERSATIONAL_API` | Natural language interface |
| Batch Processing | `ENABLE_BATCH_PROCESSING` | Multi-presentation generation |

## Project Structure

```
apps/backend/
├── app/
│   ├── api/
│   │   └── v1/
│   │       ├── endpoints/
│   │       │   ├── presentations.py    # Presentation API endpoints
│   │       │   └── templates.py        # Template management endpoints
│   │       └── api.py                  # API router configuration
│   ├── core/
│   │   ├── config.py                   # Configuration management
│   │   ├── database.py                 # Database setup
│   │   └── startup.py                  # Application initialization
│   ├── models/
│   │   └── presentation.py             # SQLAlchemy models
│   ├── schemas/
│   │   └── presentation.py             # Pydantic schemas
│   ├── services/
│   │   ├── presentation_generator.py   # Core generation service
│   │   └── ai_enhancer.py             # AI enhancement service
│   ├── utils/
│   │   └── logging.py                 # Logging utilities
│   ├── templates/                     # PowerPoint templates
│   └── static/                        # Static assets
├── requirements.txt                   # Python dependencies
├── start_server.py                   # Development server starter
├── .env.example                      # Environment template
└── README.md                         # This file
```

## Data Flow

### Template-Based Generation
1. **Template Upload**: PowerPoint template with placeholder mappings
2. **Data Input**: CSV/Excel file or custom JSON data
3. **AI Enhancement**: Generate insights and recommendations
4. **Chart Generation**: Create visualizations with AI-selected types
5. **Slide Population**: Fill templates with data and charts
6. **File Generation**: Output final PowerPoint presentation

### Conversational Generation
1. **Natural Language**: User provides description in plain English
2. **Intent Parsing**: AI extracts structured requirements
3. **Template Selection**: Choose appropriate template type
4. **Data Matching**: Find relevant data sources
5. **Generation**: Standard template-based process
6. **Delivery**: Return generated presentation

## AI Integration

### Gemini AI Features

The backend integrates with Google's Gemini AI for advanced features:

- **Narrative Generation**: Transform raw data into compelling business stories
- **Chart Intelligence**: Recommend optimal visualization types
- **Layout Optimization**: Choose best slide layouts for content
- **Insight Analysis**: Extract key insights and recommendations

### Rate Limiting & Caching

- **Smart Rate Limiting**: Prevents API quota exhaustion
- **Response Caching**: Cache AI responses for improved performance
- **Error Handling**: Graceful fallbacks when AI services are unavailable

## Database Schema

### Key Models

- **PresentationTemplate**: Template configurations and files
- **Presentation**: Generated presentation metadata
- **PresentationChart**: Chart information and AI recommendations
- **GenerationJob**: Batch processing job tracking
- **DataSource**: Uploaded data file management

## Development

### Running Tests
```bash
pytest tests/
```

### Code Formatting
```bash
black app/
isort app/
flake8 app/
```

### Database Migrations
```bash
alembic revision --autogenerate -m "Description"
alembic upgrade head
```

## Production Deployment

### Docker
```bash
docker build -t ppt-generator-backend .
docker run -p 8000:8000 --env-file .env ppt-generator-backend
```

### Environment Configuration
- Use PostgreSQL for production database
- Configure Redis for caching
- Set appropriate security keys
- Enable proper logging
- Configure CORS for frontend domains

## Troubleshooting

### Common Issues

1. **AI Features Not Working**
   - Verify `GEMINI_API_KEY` is set correctly
   - Check API quota limits
   - Review logs for authentication errors

2. **Template Loading Errors**
   - Ensure PowerPoint files are valid .pptx format
   - Verify template directory permissions
   - Check slide layout configurations

3. **Database Connection Issues**
   - Verify `DATABASE_URL` format
   - Check database server connectivity
   - Review database permissions

### Debug Mode

Enable debug mode for detailed error information:
```bash
export DEBUG=true
export LOG_LEVEL=DEBUG
python start_server.py
```

## Contributing

1. Follow PEP 8 style guidelines
2. Add type hints for all functions
3. Write comprehensive docstrings
4. Include unit tests for new features
5. Update API documentation

## License

MIT License - see LICENSE file for details