import { create } from 'zustand'
import type { SentimentData, NewsItem } from '@/types'

interface SentimentStore {
  sentiment: SentimentData | null
  news: NewsItem[]
  loading: boolean
  error: string | null
  setSentiment: (data: SentimentData) => void
  setNews: (data: NewsItem[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useSentimentStore = create<SentimentStore>((set) => ({
  sentiment: null,
  news: [],
  loading: false,
  error: null,
  setSentiment: (data) => set({ sentiment: data }),
  setNews: (data) => set({ news: data }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}))
