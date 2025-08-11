# Enterprise PowerPoint Generator

A comprehensive monorepo solution for automated PowerPoint presentation generation with AI-powered content creation, enterprise-grade scalability, and modern web technologies.

## 🏗️ Architecture

This project follows a monorepo architecture with the following structure:

```
PPT_Generator/
├── apps/
│   ├── frontend/          # React + TypeScript web application
│   └── backend/           # FastAPI Python backend
├── packages/              # Shared libraries and utilities
├── docker-compose.yml     # Container orchestration
├── package.json          # Workspace configuration
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm 9+
- Python 3.11+
- Docker and Docker Compose
- Git

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd PPT_Generator
   ```

2. **Install dependencies**
   ```bash
   # Install root workspace dependencies
   npm install
   
   # Install frontend dependencies
   cd apps/frontend && npm install && cd ../..
   
   # Install backend dependencies
   cd apps/backend && pip install -r requirements.txt && cd ../..
   ```

3. **Environment configuration**
   ```bash
   # Copy environment templates
   cp apps/backend/.env.example apps/backend/.env
   cp apps/frontend/.env.example apps/frontend/.env
   ```

4. **Start development environment**
   ```bash
   # Option 1: Using npm scripts
   npm run dev
   
   # Option 2: Using Docker Compose
   docker-compose up --build
   ```

### Docker Development

The project includes a comprehensive Docker setup for local development and production deployment:

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 📱 Applications

### Frontend (`apps/frontend`)

Modern React application with:

- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + Headless UI
- **State Management**: Zustand + TanStack Query
- **Forms**: React Hook Form + Zod validation
- **Testing**: Vitest + React Testing Library
- **Build**: Vite with hot module replacement

**Key Features:**
- Responsive design for all devices
- Real-time presentation preview
- Drag-and-drop content editor
- Template management system
- User authentication and authorization

### Backend (`apps/backend`)

Robust Python API with:

- **Framework**: FastAPI + Pydantic
- **Database**: PostgreSQL with SQLAlchemy + Alembic
- **Authentication**: JWT with secure password hashing
- **Background Tasks**: Celery + Redis
- **File Storage**: MinIO (S3-compatible)
- **AI Integration**: OpenAI + Anthropic + LangChain

**Key Features:**
- RESTful API with OpenAPI documentation
- Asynchronous processing for heavy tasks
- Enterprise-grade security and validation
- Scalable background job processing
- Multi-tenant architecture support

## 🛠️ Available Scripts

### Root Level

```bash
npm run dev              # Start both frontend and backend
npm run build            # Build frontend application
npm run test             # Run all tests
npm run lint             # Lint all code
npm run docker:build     # Build Docker containers
npm run docker:up        # Start Docker services
npm run docker:down      # Stop Docker services
npm run clean            # Clean all build artifacts
```

### Frontend Specific

```bash
cd apps/frontend
npm run dev              # Start development server
npm run build            # Build for production
npm run preview          # Preview production build
npm run test             # Run unit tests
npm run test:ui          # Run tests with UI
npm run lint             # Lint TypeScript/React code
```

### Backend Specific

```bash
cd apps/backend
python -m uvicorn main:app --reload    # Start development server
python -m pytest                      # Run tests
python -m flake8 .                    # Lint Python code
python -m black .                     # Format Python code
alembic upgrade head                   # Run database migrations
```

## 🐳 Services

The Docker setup includes the following services:

- **Frontend** (Port 3000): React development server
- **Backend** (Port 8000): FastAPI application server
- **PostgreSQL** (Port 5432): Primary database
- **Redis** (Port 6379): Caching and task queue
- **MinIO** (Ports 9000/9001): Object storage with web console
- **Worker**: Celery background task processor
- **Nginx** (Ports 80/443): Reverse proxy (production profile)

## 📦 Technology Stack

### Frontend Technologies
- React 18 with TypeScript
- Vite for fast development and building
- Tailwind CSS for utility-first styling
- TanStack Query for server state management
- Zustand for client state management
- React Hook Form for form handling
- Zod for runtime type validation

### Backend Technologies
- FastAPI for high-performance API development
- SQLAlchemy with async support
- PostgreSQL for reliable data storage
- Redis for caching and session management
- Celery for background task processing
- MinIO for scalable file storage

### AI & ML Integration
- OpenAI GPT models for content generation
- Anthropic Claude for advanced reasoning
- LangChain for AI workflow orchestration
- Custom prompt engineering for presentation creation

### DevOps & Infrastructure
- Docker for containerization
- Docker Compose for local orchestration
- Nginx for reverse proxy and load balancing
- PostgreSQL for production-grade data storage
- Redis for high-performance caching

## 🔒 Security Features

- JWT-based authentication with secure token handling
- Password hashing using bcrypt with salt
- CORS configuration for cross-origin requests
- Input validation and sanitization
- SQL injection prevention through ORM
- File upload security and validation
- Rate limiting and request throttling

## 📊 Monitoring & Observability

- Application logging with structured formats
- Error tracking and reporting
- Performance monitoring and metrics
- Health check endpoints for all services
- Database query optimization and monitoring

## 🚀 Deployment

### Production Deployment

1. **Environment Setup**
   ```bash
   # Set production environment variables
   export ENVIRONMENT=production
   export DATABASE_URL=postgresql://user:pass@host:port/db
   export REDIS_URL=redis://host:port/0
   ```

2. **Build and Deploy**
   ```bash
   # Build production images
   docker-compose -f docker-compose.yml -f docker-compose.prod.yml build
   
   # Deploy with production profile
   docker-compose --profile production up -d
   ```

### Scaling Considerations

- Horizontal scaling support for backend services
- Database connection pooling and optimization
- Redis clustering for high availability
- CDN integration for static asset delivery
- Load balancing with health checks

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript/Python coding standards
- Write comprehensive tests for new features
- Update documentation for API changes
- Use conventional commit messages
- Ensure Docker builds pass successfully

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- Create an issue in the GitHub repository
- Check the documentation in `/docs`
- Review existing discussions and solutions

---

**Enterprise PowerPoint Generator** - Transforming presentation creation with AI-powered automation and modern web technologies.