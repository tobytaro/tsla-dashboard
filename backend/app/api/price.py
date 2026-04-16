from __future__ import annotations
from fastapi import APIRouter, Query, HTTPException
from typing import Optional

from app.services.price_service import get_prices, get_latest_price
from app.config import settings

router = APIRouter(prefix="/api/price", tags=["price"])


@router.get("")
def get_price_data(
    symbol: str = Query(default=settings.SYMBOL, description="Stock symbol"),
    period: str = Query(default="1y", description="Period: 1mo, 3mo, 6mo, 1y, 2y, 5y"),
):
    """Get historical price data (OHLCV)."""
    try:
        data = get_prices(symbol=symbol, period=period)
        return {
            "symbol": symbol,
            "period": period,
            "count": len(data),
            "data": data,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch price data: {str(e)}")


@router.get("/latest")
def get_latest(
    symbol: str = Query(default=settings.SYMBOL, description="Stock symbol"),
):
    """Get the latest price quote."""
    try:
        data = get_latest_price(symbol=symbol)
        if data is None:
            raise HTTPException(status_code=404, detail=f"No price data found for {symbol}")
        return data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch latest price: {str(e)}")
