from __future__ import annotations
from fastapi import APIRouter, Query, HTTPException

from app.services.technical_service import get_indicators
from app.config import settings

router = APIRouter(prefix="/api/technical", tags=["technical"])


@router.get("/indicators")
def get_technical_indicators(
    symbol: str = Query(default=settings.SYMBOL, description="Stock symbol"),
    period: str = Query(default="1y", description="Period for data: 1mo, 3mo, 6mo, 1y"),
):
    """Get technical indicators (MA, RSI, MACD, BOLL)."""
    try:
        data = get_indicators(symbol=symbol, period=period)
        return {
            "symbol": symbol,
            "period": period,
            "count": len(data),
            "indicators": data,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to compute indicators: {str(e)}")
