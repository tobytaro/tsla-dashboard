from __future__ import annotations
from sqlalchemy import Column, Integer, String, Float, Date, DateTime, JSON
from datetime import datetime

from app.database import Base


class Price(Base):
    __tablename__ = "prices"

    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(10), nullable=False, index=True)
    date = Column(Date, nullable=False, index=True)
    open = Column(Float, nullable=True)
    high = Column(Float, nullable=True)
    low = Column(Float, nullable=True)
    close = Column(Float, nullable=True)
    volume = Column(Integer, nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "symbol": self.symbol,
            "date": self.date.isoformat() if self.date else None,
            "open": self.open,
            "high": self.high,
            "low": self.low,
            "close": self.close,
            "volume": self.volume,
        }


class Financial(Base):
    __tablename__ = "financials"

    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(10), nullable=False, index=True)
    period = Column(String(20), nullable=False)
    report_type = Column(String(30), nullable=False, index=True)
    data = Column(JSON, nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "symbol": self.symbol,
            "period": self.period,
            "report_type": self.report_type,
            "data": self.data,
        }


class Indicator(Base):
    __tablename__ = "indicators"

    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(10), nullable=False, index=True)
    date = Column(Date, nullable=False, index=True)
    ma5 = Column(Float, nullable=True)
    ma20 = Column(Float, nullable=True)
    ma60 = Column(Float, nullable=True)
    rsi = Column(Float, nullable=True)
    macd = Column(Float, nullable=True)
    macd_signal = Column(Float, nullable=True)
    boll_upper = Column(Float, nullable=True)
    boll_lower = Column(Float, nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "symbol": self.symbol,
            "date": self.date.isoformat() if self.date else None,
            "ma5": self.ma5,
            "ma20": self.ma20,
            "ma60": self.ma60,
            "rsi": self.rsi,
            "macd": self.macd,
            "macd_signal": self.macd_signal,
            "boll_upper": self.boll_upper,
            "boll_lower": self.boll_lower,
        }


class Sentiment(Base):
    __tablename__ = "sentiment"

    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(10), nullable=False, index=True)
    date = Column(Date, nullable=False, index=True)
    composite_score = Column(Float, nullable=True)
    fear_greed = Column(Float, nullable=True)
    news_sentiment = Column(Float, nullable=True)
    social_sentiment = Column(Float, nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "symbol": self.symbol,
            "date": self.date.isoformat() if self.date else None,
            "composite_score": self.composite_score,
            "fear_greed": self.fear_greed,
            "news_sentiment": self.news_sentiment,
            "social_sentiment": self.social_sentiment,
        }


class News(Base):
    __tablename__ = "news"

    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(10), nullable=False, index=True)
    date = Column(DateTime, nullable=False, index=True)
    title = Column(String(500), nullable=False)
    source = Column(String(100), nullable=True)
    url = Column(String(1000), nullable=True)
    sentiment_score = Column(Float, nullable=True)
    impact_score = Column(Float, nullable=True)
    content = Column(String(5000), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "symbol": self.symbol,
            "date": self.date.isoformat() if self.date else None,
            "title": self.title,
            "source": self.source,
            "url": self.url,
            "sentiment_score": self.sentiment_score,
            "impact_score": self.impact_score,
            "content": self.content,
        }
