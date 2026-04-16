from __future__ import annotations
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from app.config import settings


def _update_prices():
    """Background task: refresh price data."""
    try:
        from app.services.price_service import fetch_and_store
        result = fetch_and_store(settings.SYMBOL, "1y")
        print(f"[Scheduler] Prices updated: {len(result)} records for {settings.SYMBOL}")
    except Exception as e:
        print(f"[Scheduler] Price update failed: {e}")


def _update_indicators():
    """Background task: refresh technical indicators."""
    try:
        from app.services.technical_service import compute_and_store
        result = compute_and_store(settings.SYMBOL, "1y")
        print(f"[Scheduler] Indicators updated: {len(result)} records for {settings.SYMBOL}")
    except Exception as e:
        print(f"[Scheduler] Indicator update failed: {e}")


def _update_news():
    """Background task: refresh news data."""
    try:
        from app.services.news_service import fetch_and_store
        result = fetch_and_store(settings.SYMBOL)
        print(f"[Scheduler] News updated: {len(result)} records for {settings.SYMBOL}")
    except Exception as e:
        print(f"[Scheduler] News update failed: {e}")


def _update_sentiment():
    """Background task: refresh sentiment data."""
    try:
        from app.services.sentiment_service import compute_and_store
        result = compute_and_store(settings.SYMBOL)
        print(f"[Scheduler] Sentiment updated: {len(result)} records for {settings.SYMBOL}")
    except Exception as e:
        print(f"[Scheduler] Sentiment update failed: {e}")


def _initial_load():
    """Run all fetch tasks once at startup."""
    print("[Scheduler] Running initial data load...")
    _update_prices()
    _update_indicators()
    _update_news()
    _update_sentiment()
    print("[Scheduler] Initial data load complete.")


scheduler = AsyncIOScheduler()


def setup_scheduler():
    """Configure and start the scheduler."""
    scheduler.add_job(
        _update_prices,
        "interval",
        minutes=settings.PRICE_INTERVAL_MINUTES,
        id="update_prices",
        replace_existing=True,
        max_instances=1,
    )
    scheduler.add_job(
        _update_indicators,
        "interval",
        minutes=settings.INDICATOR_INTERVAL_MINUTES,
        id="update_indicators",
        replace_existing=True,
        max_instances=1,
    )
    scheduler.add_job(
        _update_news,
        "interval",
        minutes=settings.NEWS_INTERVAL_MINUTES,
        id="update_news",
        replace_existing=True,
        max_instances=1,
    )
    scheduler.add_job(
        _update_sentiment,
        "interval",
        hours=1,
        id="update_sentiment",
        replace_existing=True,
        max_instances=1,
    )
    # Initial load
    scheduler.add_job(
        _initial_load,
        "interval",
        seconds=5,
        id="initial_load",
        max_instances=1,
        misfire_grace_time=10,
    )

    scheduler.start()
    print("[Scheduler] APScheduler started.")


def shutdown_scheduler():
    """Shut down the scheduler gracefully."""
    if scheduler.running:
        scheduler.shutdown(wait=False)
        print("[Scheduler] APScheduler shut down.")
