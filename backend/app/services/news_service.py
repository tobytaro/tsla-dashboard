from __future__ import annotations
import yfinance as yf
from datetime import datetime, timedelta
from typing import Optional

from app.database import SessionLocal
from app.models import News
from app.config import settings

_cache: dict[str, tuple[list[dict], float]] = {}


def _get_cache(key: str) -> Optional[list[dict]]:
    if key in _cache:
        data, expiry = _cache[key]
        if datetime.now().timestamp() < expiry:
            return data
        del _cache[key]
    return None


def _set_cache(key: str, data: list[dict], ttl: int = 1800):
    _cache[key] = (data, datetime.now().timestamp() + ttl)


def get_raw_news(symbol: str = settings.SYMBOL) -> list[dict]:
    """Fetch raw news from yfinance (no DB storage)."""
    ticker = yf.Ticker(symbol)
    try:
        news_list = ticker.news
        if not news_list:
            return []

        results = []
        for item in news_list:
            # New yfinance format: nested content dict
            content = item.get("content", item)
            title = content.get("title", "")
            desc = content.get("summary", "") or content.get("description", "")
            provider = content.get("provider", {})
            source = provider.get("displayName", "")
            url_obj = content.get("canonicalUrl", content.get("clickThroughUrl", {}))
            url = url_obj.get("url", "") if isinstance(url_obj, dict) else url_obj
            
            pub_date_str = content.get("pubDate", "")
            try:
                pub_date = datetime.fromisoformat(pub_date_str.replace("Z", "+00:00")) if pub_date_str else datetime.utcnow()
            except Exception:
                pub_date = datetime.utcnow()

            results.append({
                "symbol": symbol,
                "date": pub_date,
                "title": title,
                "source": source,
                "url": url,
                "content": desc,
                "sentiment_score": None,
                "impact_score": None,
            })
        return results
    except Exception:
        return []


def fetch_and_store(symbol: str = settings.SYMBOL):
    """Fetch news from yfinance and store in DB."""
    raw_news = get_raw_news(symbol)
    from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
    analyzer = SentimentIntensityAnalyzer()

    db = SessionLocal()
    try:
        # Clear news older than 7 days
        cutoff = datetime.utcnow() - timedelta(days=7)
        db.query(News).filter(
            News.symbol == symbol,
            News.date < cutoff,
        ).delete(synchronize_session=False)

        stored = []
        for item in raw_news:
            # Check if already exists
            existing = db.query(News).filter(
                News.symbol == symbol,
                News.url == item["url"],
            ).first()
            if existing:
                continue

            # Compute sentiment
            text = f"{item['title']} {item['content']}"
            scores = analyzer.polarity_scores(text)

            record = News(
                symbol=item["symbol"],
                date=item["date"],
                title=item["title"],
                source=item["source"],
                url=item["url"],
                content=item["content"],
                sentiment_score=round(scores["compound"], 4),
                impact_score=round(abs(scores["compound"]) * 100, 2),
            )
            db.add(record)
            stored.append(record.to_dict())

        db.commit()
        return stored
    finally:
        db.close()


def get_news(symbol: str = settings.SYMBOL, limit: int = 20) -> list[dict]:
    """Get news from DB, fetch if missing."""
    cache_key = f"news_{symbol}"
    cached = _get_cache(cache_key)
    if cached is not None:
        return cached[:limit]

    db = SessionLocal()
    try:
        count = db.query(News).filter(News.symbol == symbol).count()

        if count < 3:
            fetch_and_store(symbol)

        rows = db.query(News).filter(
            News.symbol == symbol
        ).order_by(News.date.desc()).limit(limit).all()

        result = [r.to_dict() for r in rows]
        _set_cache(cache_key, result, ttl=1800)
        return result
    finally:
        db.close()
