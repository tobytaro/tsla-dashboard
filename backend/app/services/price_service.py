from __future__ import annotations
import yfinance as yf
from datetime import datetime, timedelta, date
from typing import Optional

from app.database import SessionLocal
from app.models import Price
from app.config import settings

# Simple in-memory cache: {cache_key: (data, expiry_timestamp)}
_cache: dict[str, tuple[list[dict], float]] = {}


def _get_cache(key: str) -> Optional[list[dict]]:
    if key in _cache:
        data, expiry = _cache[key]
        if datetime.now().timestamp() < expiry:
            return data
        del _cache[key]
    return None


def _set_cache(key: str, data: list[dict], ttl: int = 300):
    _cache[key] = (data, datetime.now().timestamp() + ttl)


def fetch_and_store(symbol: str = settings.SYMBOL, period: str = "1y"):
    """Fetch historical prices from yfinance and store in DB."""
    ticker = yf.Ticker(symbol)
    df = ticker.history(period=period)
    if df.empty:
        return []

    db = SessionLocal()
    try:
        # Upsert logic: delete existing records for the symbol + period range
        start_date = df.index[0].date()
        end_date = df.index[-1].date()
        db.query(Price).filter(
            Price.symbol == symbol,
            Price.date >= start_date,
            Price.date <= end_date,
        ).delete(synchronize_session=False)

        prices = []
        for idx, row in df.iterrows():
            p = Price(
                symbol=symbol,
                date=idx.date() if hasattr(idx, "date") else date.fromisoformat(str(idx)[:10]),
                open=float(row.get("Open", 0)),
                high=float(row.get("High", 0)),
                low=float(row.get("Low", 0)),
                close=float(row.get("Close", 0)),
                volume=int(row.get("Volume", 0)),
            )
            prices.append(p)
        db.add_all(prices)
        db.commit()
        return [p.to_dict() for p in prices]
    finally:
        db.close()


def get_prices(symbol: str = settings.SYMBOL, period: str = "1y") -> list[dict]:
    """Get historical prices from DB, fetch from yfinance if missing or stale."""
    cache_key = f"prices_{symbol}_{period}"
    cached = _get_cache(cache_key)
    if cached is not None:
        return cached

    db = SessionLocal()
    try:
        # Check if we have recent data
        cutoff = (datetime.now() - timedelta(days=1)).date()
        count = db.query(Price).filter(
            Price.symbol == symbol, Price.date >= cutoff
        ).count()

        if count < 2:
            # Stale or missing, fetch fresh
            result = fetch_and_store(symbol, period)
        else:
            start = (datetime.now() - timedelta(days=365 if period == "1y" else 180 if period == "6mo" else 90)).date()
            rows = db.query(Price).filter(
                Price.symbol == symbol, Price.date >= start
            ).order_by(Price.date).all()
            result = [r.to_dict() for r in rows]

        _set_cache(cache_key, result, ttl=settings.CACHE_TTL_SECONDS)
        return result
    finally:
        db.close()


def get_latest_price(symbol: str = settings.SYMBOL) -> Optional[dict]:
    """Get the most recent price quote."""
    cache_key = f"latest_{symbol}"
    cached = _get_cache(cache_key)
    if cached is not None:
        return cached[0] if cached else None

    db = SessionLocal()
    try:
        row = db.query(Price).filter(
            Price.symbol == symbol
        ).order_by(Price.date.desc()).first()

        if row:
            result = row.to_dict()
            # Fetch previous close for change calculation
            prev = db.query(Price).filter(
                Price.symbol == symbol, Price.date < row.date
            ).order_by(Price.date.desc()).first()
            if prev:
                result["previousClose"] = prev.close
                result["change"] = round(result["close"] - prev.close, 2)
                result["changePercent"] = round((result["change"] / prev.close) * 100, 2)
            _set_cache(cache_key, [result], ttl=60)  # 1 min for latest
            return result

        # Fallback: fetch from yfinance
        ticker = yf.Ticker(symbol)
        info = ticker.history(period="5d")
        if info.empty:
            return None
        last = info.iloc[-1]
        result = {
            "symbol": symbol,
            "date": info.index[-1].strftime("%Y-%m-%d"),
            "open": float(last.get("Open", 0)),
            "high": float(last.get("High", 0)),
            "low": float(last.get("Low", 0)),
            "close": float(last.get("Close", 0)),
            "volume": int(last.get("Volume", 0)),
        }
        _set_cache(cache_key, [result], ttl=60)
        return result
    finally:
        db.close()
