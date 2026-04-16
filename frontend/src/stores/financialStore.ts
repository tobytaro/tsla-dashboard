import { create } from 'zustand'
import type { FinancialData } from '@/types'

interface FinancialStore {
  financials: FinancialData[]
  loading: boolean
  error: string | null
  setFinancials: (data: FinancialData[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useFinancialStore = create<FinancialStore>((set) => ({
  financials: [],
  loading: false,
  error: null,
  setFinancials: (data) => set({ financials: data }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}))
