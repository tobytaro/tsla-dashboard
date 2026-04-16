from __future__ import annotations
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: init DB on startup, shutdown scheduler on exit."""
    from app.scheduler import setup_scheduler, shutdown_scheduler

    # Initialize database tables
    init_db()
    print("[App] Database initialized.")

    # Start scheduler
    setup_scheduler()
    print("[App] Scheduler started.")

    yield

    # Shutdown
    shutdown_scheduler()
    print("[App] Application shutting down.")


app = FastAPI(
    title="TSLA Dashboard API",
    description="Backend API for Tesla (TSLA) stock dashboard",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API routers
from app.api import price, financials, technical, sentiment  # noqa: E402

app.include_router(price.router)
app.include_router(financials.router)
app.include_router(technical.router)
app.include_router(sentiment.router)


@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {
        "status": "ok",
        "symbol": settings.SYMBOL,
        "database": settings.DATABASE_URL,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
