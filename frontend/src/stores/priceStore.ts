import { create } from 'zustand'
import type { PriceData, CandlestickData } from '@/types'

interface PriceStore {
  latestPrice: PriceData | null
  candlesticks: CandlestickData[]
  loading: boolean
  error: string | null
  setLatestPrice: (data: PriceData) => void
  setCandlesticks: (data: CandlestickData[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const usePriceStore = create<PriceStore>((set) => ({
  latestPrice: null,
  candlesticks: [],
  loading: false,
  error: null,
  setLatestPrice: (data) => set({ latestPrice: data }),
  setCandlesticks: (data) => set({ candlesticks: data }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}))
