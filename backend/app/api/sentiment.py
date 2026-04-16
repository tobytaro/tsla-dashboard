from __future__ import annotations
from fastapi import APIRouter, Query, HTTPException

from app.services.sentiment_service import get_sentiment
from app.services.news_service import get_news
from app.config import settings

router = APIRouter(prefix="/api", tags=["sentiment", "news"])


@router.get("/sentiment")
def get_sentiment_data(
    symbol: str = Query(default=settings.SYMBOL, description="Stock symbol"),
):
    """Get comprehensive sentiment index."""
    try:
        data = get_sentiment(symbol=symbol)
        return {
            "symbol": symbol,
            "count": len(data),
            "data": data,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch sentiment: {str(e)}")


@router.get("/news")
def get_news_data(
    symbol: str = Query(default=settings.SYMBOL, description="Stock symbol"),
    limit: int = Query(default=20, ge=1, le=100, description="Number of news items"),
):
    """Get news list."""
    try:
        data = get_news(symbol=symbol, limit=limit)
        return {
            "symbol": symbol,
            "count": len(data),
            "data": data,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch news: {str(e)}")
