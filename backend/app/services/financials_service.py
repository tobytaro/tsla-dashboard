from __future__ import annotations
import json
import yfinance as yf
from datetime import datetime, timedelta
from typing import Optional

from app.database import SessionLocal
from app.models import Financial
from app.config import settings

_cache: dict[str, tuple] = {}


def _get_cache(key: str) -> Optional[dict]:
    if key in _cache:
        data, expiry = _cache[key]
        if datetime.now().timestamp() < expiry:
            return data
        del _cache[key]
    return None


def _set_cache(key: str, data, ttl: int = 3600):
    _cache[key] = (data, datetime.now().timestamp() + ttl)


def _serialize_financials(raw) -> list[dict]:
    """Convert yfinance financials DataFrame to a serializable list of dicts."""
    import math
    if raw is None or raw.empty:
        return []
    records = raw.to_dict()
    result = []
    for col_name, values in records.items():
        entry = {"period": str(col_name)}
        for k, v in values.items():
            if hasattr(v, "item"):
                val = v.item()
            elif isinstance(v, (int, float)):
                val = v
            elif v is not None:
                val = str(v)
            else:
                val = None
            # Handle NaN/Inf for JSON compatibility
            if isinstance(val, float) and (math.isnan(val) or math.isinf(val)):
                val = None
            entry[str(k)] = val
        result.append(entry)
    return result


def fetch_and_store(symbol: str = settings.SYMBOL):
    """Fetch all financial reports and store in DB."""
    ticker = yf.Ticker(symbol)

    db = SessionLocal()
    try:
        report_map = {
            "income": ticker.income_stmt,
            "balance": ticker.balance_sheet,
            "cashflow": ticker.cash_flow,
        }

        for report_type, df in report_map.items():
            # Delete existing records for this symbol/report_type
            db.query(Financial).filter(
                Financial.symbol == symbol,
                Financial.report_type == report_type,
            ).delete(synchronize_session=False)

            data = _serialize_financials(df)
            for item in data:
                period = item.pop("period", "N/A")
                record = Financial(
                    symbol=symbol,
                    period=period,
                    report_type=report_type,
                    data=item,
                )
                db.add(record)
        db.commit()
        return {"status": "ok", "symbol": symbol}
    finally:
        db.close()


def get_financials(symbol: str = settings.SYMBOL, report_type: str = "income") -> list[dict]:
    """Get financial data from DB, fetch if missing."""
    cache_key = f"financials_{symbol}_{report_type}"
    cached = _get_cache(cache_key)
    if cached is not None:
        return cached

    db = SessionLocal()
    try:
        rows = db.query(Financial).filter(
            Financial.symbol == symbol,
            Financial.report_type == report_type,
        ).all()

        if not rows:
            fetch_and_store(symbol)
            rows = db.query(Financial).filter(
                Financial.symbol == symbol,
                Financial.report_type == report_type,
            ).all()

        result = [r.to_dict() for r in rows]
        _set_cache(cache_key, result, ttl=3600 * 24)  # 24h cache
        return result
    finally:
        db.close()


def get_income_statement(symbol: str = settings.SYMBOL) -> list[dict]:
    return get_financials(symbol, "income")


def get_balance_sheet(symbol: str = settings.SYMBOL) -> list[dict]:
    return get_financials(symbol, "balance")


def get_cashflow(symbol: str = settings.SYMBOL) -> list[dict]:
    return get_financials(symbol, "cashflow")
