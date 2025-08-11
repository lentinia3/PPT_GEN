"""
Database configuration and session management

SQLAlchemy setup with connection pooling, session management,
and database initialization for the PowerPoint Generator API.
"""

from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import StaticPool
import logging

from app.core.config import get_settings
from app.models.presentation import Base

settings = get_settings()
logger = logging.getLogger(__name__)

# Create database engine
engine = create_engine(
    settings.database_url,
    pool_size=settings.database.pool_size,
    max_overflow=settings.database.max_overflow,
    pool_timeout=settings.database.pool_timeout,
    echo=settings.database.echo,
    # Use StaticPool for SQLite to handle threading
    poolclass=StaticPool if settings.database_url.startswith("sqlite") else None,
    connect_args={"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
)

# Configure session factory
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


def create_tables():
    """Create all database tables"""
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables created successfully")
    except Exception as e:
        logger.error(f"Failed to create database tables: {e}")
        raise


def get_db() -> Session:
    """
    Get database session for dependency injection
    
    Yields:
        Session: SQLAlchemy database session
    """
    db = SessionLocal()
    try:
        yield db
    except Exception as e:
        logger.error(f"Database session error: {e}")
        db.rollback()
        raise
    finally:
        db.close()


@event.listens_for(engine, "connect")
def set_sqlite_pragma(dbapi_connection, connection_record):
    """Set SQLite pragmas for better performance"""
    if settings.database_url.startswith("sqlite"):
        cursor = dbapi_connection.cursor()
        # Enable foreign key constraints
        cursor.execute("PRAGMA foreign_keys=ON")
        # Set WAL mode for better concurrency
        cursor.execute("PRAGMA journal_mode=WAL")
        # Set synchronous mode
        cursor.execute("PRAGMA synchronous=NORMAL")
        cursor.close()


# Database health check
def check_database_health() -> dict:
    """
    Check database connectivity and health
    
    Returns:
        dict: Health status information
    """
    try:
        with engine.connect() as connection:
            # Execute a simple query
            result = connection.execute("SELECT 1")
            result.fetchone()
            
        return {
            "status": "healthy",
            "database_url": settings.database_url.split("@")[-1] if "@" in settings.database_url else "local",
            "pool_size": engine.pool.size(),
            "checked_in": engine.pool.checkedin(),
            "checked_out": engine.pool.checkedout()
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e),
            "database_url": "connection_failed"
        }