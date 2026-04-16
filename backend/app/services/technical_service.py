from __future__ import annotations
import pandas as pd
from datetime import datetime, timedelta, date
from typing import Optional

from app.database import SessionLocal
from app.models import Indicator, Price
from app.config import settings

_cache: dict[str, tuple[list[dict], float]] = {}


def _get_cache(key: str) -> Optional[list[dict]]:
    if key in _cache:
        data, expiry = _cache[key]
        if datetime.now().timestamp() < expiry:
            return data
        del _cache[key]
    return None


def _set_cache(key: str, data: list[dict], ttl: int = 900):
    _cache[key] = (data, datetime.now().timestamp() + ttl)


def _sma(series: pd.Series, length: int) -> pd.Series:
    """Simple Moving Average."""
    return series.rolling(window=length, min_periods=length).mean()


def _rsi(series: pd.Series, period: int = 14) -> pd.Series:
    """Relative Strength Index."""
    delta = series.diff()
    gain = delta.where(delta > 0, 0.0)
    loss = (-delta).where(delta < 0, 0.0)
    avg_gain = gain.ewm(com=period - 1, min_periods=period).mean()
    avg_loss = loss.ewm(com=period - 1, min_periods=period).mean()
    rs = avg_gain / avg_loss.replace(0, float("nan"))
    return 100 - (100 / (1 + rs))


def _macd(series: pd.Series, fast: int = 12, slow: int = 26, signal: int = 9) -> tuple[pd.Series, pd.Series]:
    """MACD line and signal line."""
    ema_fast = series.ewm(span=fast, adjust=False).mean()
    ema_slow = series.ewm(span=slow, adjust=False).mean()
    macd_line = ema_fast - ema_slow
    signal_line = macd_line.ewm(span=signal, adjust=False).mean()
    return macd_line, signal_line


def _bollinger_bands(series: pd.Series, length: int = 20, std: float = 2.0) -> tuple[pd.Series, pd.Series]:
    """Bollinger Bands upper and lower."""
    middle = _sma(series, length)
    rolling_std = series.rolling(window=length, min_periods=length).std()
    upper = middle + (rolling_std * std)
    lower = middle - (rolling_std * std)
    return upper, lower


def compute_and_store(symbol: str = settings.SYMBOL, period: str = "1y"):
    """Compute technical indicators from price data and store in DB."""
    db = SessionLocal()
    try:
        rows = db.query(Price).filter(
            Price.symbol == symbol
        ).order_by(Price.date.desc()).limit(200).all()

        if not rows:
            from app.services.price_service import fetch_and_store
            fetch_and_store(symbol, period)
            rows = db.query(Price).filter(
                Price.symbol == symbol
            ).order_by(Price.date.desc()).limit(200).all()

        if not rows:
            return []

        rows = list(rows)
        rows.reverse()
        df = pd.DataFrame([{
            "date": r.date,
            "open": r.open,
            "high": r.high,
            "low": r.low,
            "close": r.close,
            "volume": r.volume,
        } for r in rows])
        df.set_index("date", inplace=True)

        # Compute indicators using pure pandas
        df["ma5"] = _sma(df["close"], 5)
        df["ma20"] = _sma(df["close"], 20)
        df["ma60"] = _sma(df["close"], 60)
        df["rsi"] = _rsi(df["close"], 14)
        macd_line, signal_line = _macd(df["close"])
        df["macd"] = macd_line
        df["macd_signal"] = signal_line
        boll_upper, boll_lower = _bollinger_bands(df["close"])
        df["boll_upper"] = boll_upper
        df["boll_lower"] = boll_lower

        # Delete existing indicators for symbol
        db.query(Indicator).filter(
            Indicator.symbol == symbol
        ).delete(synchronize_session=False)

        indicators = []
        for idx, row in df.iterrows():
            ind = Indicator(
                symbol=symbol,
                date=idx.date() if hasattr(idx, "date") else date.fromisoformat(str(idx)[:10]),
                ma5=_safe_float(row.get("ma5")),
                ma20=_safe_float(row.get("ma20")),
                ma60=_safe_float(row.get("ma60")),
                rsi=_safe_float(row.get("rsi")),
                macd=_safe_float(row.get("macd")),
                macd_signal=_safe_float(row.get("macd_signal")),
                boll_upper=_safe_float(row.get("boll_upper")),
                boll_lower=_safe_float(row.get("boll_lower")),
            )
            indicators.append(ind)

        db.add_all(indicators)
        db.commit()
        return [i.to_dict() for i in indicators]
    finally:
        db.close()


def _safe_float(val) -> Optional[float]:
    try:
        if val is None or pd.isna(val):
            return None
        return float(val)
    except (ValueError, TypeError):
        return None


def get_indicators(symbol: str = settings.SYMBOL, period: str = "1y") -> list[dict]:
    """Get indicators from DB, compute if missing."""
    cache_key = f"indicators_{symbol}"
    cached = _get_cache(cache_key)
    if cached is not None:
        return cached

    db = SessionLocal()
    try:
        count = db.query(Indicator).filter(Indicator.symbol == symbol).count()

        if count < 5:
            result = compute_and_store(symbol, period)
        else:
            cutoff = (datetime.now() - timedelta(days=365)).date()
            rows = db.query(Indicator).filter(
                Indicator.symbol == symbol,
                Indicator.date >= cutoff,
            ).order_by(Indicator.date).all()
            result = [r.to_dict() for r in rows]

        _set_cache(cache_key, result, ttl=900)
        return result
    finally:
        db.close()
