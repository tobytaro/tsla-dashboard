from __future__ import annotations
from datetime import datetime, date
from typing import Optional

from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from app.database import SessionLocal
from app.models import Sentiment
from app.config import settings

_cache: dict[str, tuple[list[dict], float]] = {}

# Initialize VADER analyzer
vader_analyzer = SentimentIntensityAnalyzer()


def _get_cache(key: str) -> Optional[list[dict]]:
    if key in _cache:
        data, expiry = _cache[key]
        if datetime.now().timestamp() < expiry:
            return data
        del _cache[key]
    return None


def _set_cache(key: str, data: list[dict], ttl: int = 600):
    _cache[key] = (data, datetime.now().timestamp() + ttl)


def _vader_sentiment(text: str) -> dict:
    """Calculate sentiment scores using VADER."""
    scores = vader_analyzer.polarity_scores(text)
    return {
        "compound": scores["compound"],
        "positive": scores["pos"],
        "neutral": scores["neu"],
        "negative": scores["neg"],
    }


def _finbert_sentiment(text: str) -> dict:
    """FinBERT sentiment analysis placeholder.
    
    Uses VADER as fallback. To enable real FinBERT:
    from transformers import pipeline
    finbert = pipeline("sentiment-analysis", model="ProsusAI/finbert")
    result = finbert(text)
    label = result[0]["label"]
    score = result[0]["score"]
    return {"compound": score if label == "positive" else -score}
    """
    return _vader_sentiment(text)


def _compute_fear_greed(news_scores: list[float]) -> float:
    """Simplified fear & greed index from news sentiment scores."""
    if not news_scores:
        return 50.0  # neutral
    avg = sum(news_scores) / len(news_scores)
    # Map [-1, 1] to [0, 100]
    return round((avg + 1) * 50, 2)


def compute_and_store(symbol: str = settings.SYMBOL):
    """Compute sentiment from recent news and store in DB."""
    from app.services.news_service import get_raw_news

    db = SessionLocal()
    try:
        raw_news = get_raw_news(symbol)
        news_scores = []

        for item in raw_news:
            text = f"{item.get('title', '')} {item.get('content', '')}"
            sentiment = _vader_sentiment(text)
            news_scores.append(sentiment["compound"])

        avg_news = sum(news_scores) / len(news_scores) if news_scores else 0.0
        # Social sentiment: use VADER on symbol mentions (simulated with symbol name)
        social_text = f"{symbol} stock market performance"
        social_score = _vader_sentiment(social_text)["compound"]

        composite = round((avg_news * 0.7 + social_score * 0.3), 4)
        fear_greed = _compute_fear_greed(news_scores)

        today = date.today()

        # Upsert: remove existing for today
        db.query(Sentiment).filter(
            Sentiment.symbol == symbol,
            Sentiment.date == today,
        ).delete(synchronize_session=False)

        record = Sentiment(
            symbol=symbol,
            date=today,
            composite_score=composite,
            fear_greed=fear_greed,
            news_sentiment=round(avg_news, 4),
            social_sentiment=round(social_score, 4),
        )
        db.add(record)
        db.commit()

        return [record.to_dict()]
    finally:
        db.close()


def get_sentiment(symbol: str = settings.SYMBOL) -> list[dict]:
    """Get sentiment data from DB, compute if missing."""
    cache_key = f"sentiment_{symbol}"
    cached = _get_cache(cache_key)
    if cached is not None:
        return cached

    db = SessionLocal()
    try:
        rows = db.query(Sentiment).filter(
            Sentiment.symbol == symbol
        ).order_by(Sentiment.date.desc()).limit(30).all()

        if not rows:
            result = compute_and_store(symbol)
        else:
            result = [r.to_dict() for r in rows]

        _set_cache(cache_key, result, ttl=600)
        return result
    finally:
        db.close()
