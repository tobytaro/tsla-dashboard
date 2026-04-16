export interface PriceData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timestamp: string;
  previousClose: number;
}

export interface CandlestickData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface FinancialData {
  period: string;
  revenue: number;
  netIncome: number;
  eps: number;
  grossProfit: number;
  operatingIncome: number;
  freeCashFlow: number;
  grossMargin: number;
  operatingMargin: number;
  netMargin: number;
}

export interface IndicatorData {
  date: string;
  close: number;
  rsi: number;
  macd: number;
  macdSignal: number;
  macdHistogram: number;
  bollUpper: number;
  bollMiddle: number;
  bollLower: number;
  ma5: number;
  ma20: number;
  ma60: number;
}

export interface SentimentData {
  score: number;
  label: string;
  fearGreedIndex: number;
  socialMentions: number;
  positiveRatio: number;
  negativeRatio: number;
  neutralRatio: number;
  timestamp: string;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  summary: string;
  imageUrl?: string;
}
