from __future__ import annotations
from fastapi import APIRouter, Query, HTTPException

from app.services.financials_service import (
    get_income_statement,
    get_balance_sheet,
    get_cashflow,
)
from app.config import settings

router = APIRouter(prefix="/api/financials", tags=["financials"])


@router.get("/income")
def get_income(
    symbol: str = Query(default=settings.SYMBOL, description="Stock symbol"),
):
    """Get income statement data."""
    try:
        data = get_income_statement(symbol=symbol)
        return {
            "symbol": symbol,
            "report_type": "income",
            "count": len(data),
            "data": data,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch income statement: {str(e)}")


@router.get("/balance")
def get_balance(
    symbol: str = Query(default=settings.SYMBOL, description="Stock symbol"),
):
    """Get balance sheet data."""
    try:
        data = get_balance_sheet(symbol=symbol)
        return {
            "symbol": symbol,
            "report_type": "balance",
            "count": len(data),
            "data": data,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch balance sheet: {str(e)}")


@router.get("/cashflow")
def get_cashflow_data(
    symbol: str = Query(default=settings.SYMBOL, description="Stock symbol"),
):
    """Get cash flow statement data."""
    try:
        data = get_cashflow(symbol=symbol)
        return {
            "symbol": symbol,
            "report_type": "cashflow",
            "count": len(data),
            "data": data,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch cash flow: {str(e)}")
