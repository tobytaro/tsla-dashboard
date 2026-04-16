import axios from 'axios'
import type {
  PriceData,
  CandlestickData,
  FinancialData,
  IndicatorData,
  SentimentData,
  NewsItem,
} from '@/types'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// ---- Price ----
export async function fetchLatestPrice(): Promise<PriceData> {
  const { data } = await api.get<PriceData>('/price/latest')
  return data
}

export async function fetchCandlesticks(
  symbol = 'TSLA',
  period = '1d'
): Promise<CandlestickData[]> {
  const { data } = await api.get<CandlestickData[]>('/price/candlesticks', {
    params: { symbol, period },
  })
  return data
}

// ---- Financials ----
export async function fetchFinancials(
  symbol = 'TSLA'
): Promise<FinancialData[]> {
  const { data } = await api.get<FinancialData[]>('/financials', {
    params: { symbol },
  })
  return data
}

// ---- Technical ----
export async function fetchIndicators(
  symbol = 'TSLA',
  period = '1d'
): Promise<IndicatorData[]> {
  const { data } = await api.get<IndicatorData[]>('/technical/indicators', {
    params: { symbol, period },
  })
  return data
}

// ---- Sentiment ----
export async function fetchSentiment(
  symbol = 'TSLA'
): Promise<SentimentData> {
  const { data } = await api.get<SentimentData>('/sentiment', {
    params: { symbol },
  })
  return data
}

// ---- News ----
export async function fetchNews(
  symbol = 'TSLA',
  limit = 20
): Promise<NewsItem[]> {
  const { data } = await api.get<NewsItem[]>('/news', {
    params: { symbol, limit },
  })
  return data
}
