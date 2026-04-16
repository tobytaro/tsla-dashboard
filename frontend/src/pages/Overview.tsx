import { useState, useEffect } from 'react'
import ReactECharts from 'echarts-for-react'
import { TrendingUp, TrendingDown, BarChart3 } from 'lucide-react'
import MetricCard from '@/components/MetricCard'
import ChartCard from '@/components/ChartCard'
import axios from 'axios'

interface CandleData {
  date: string; open: number; high: number; low: number; close: number; volume: number;
}

export default function Overview() {
  const [price, setPrice] = useState<any>(null)
  const [candles, setCandles] = useState<CandleData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [priceRes, candleRes] = await Promise.all([
          axios.get('/api/price/latest'),
          axios.get('/api/price', { params: { period: '6mo' } }),
        ])
        const p = priceRes.data
        // Calculate change if not provided
        if (p.change === undefined && p.previousClose) {
          p.change = p.close - p.previousClose
          p.changePercent = (p.change / p.previousClose) * 100
        }
        setPrice(p)
        setCandles(candleRes.data.data || [])
      } catch (e) {
        console.error('Failed to fetch overview data', e)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <div className="text-gray-400 p-8">加载中...</div>
  if (!price) return <div className="text-danger p-8">数据加载失败</div>

  const chartOption = {
    backgroundColor: 'transparent',
    grid: [
      { left: 60, right: 30, top: 30, bottom: 60, height: '65%' },
      { left: 60, right: 30, bottom: 20, height: '15%', top: '78%' },
    ],
    xAxis: [
      { type: 'category', data: candles.map(c => c.date), gridIndex: 0, axisLabel: { show: false } },
      { type: 'category', data: candles.map(c => c.date), gridIndex: 1, axisTick: { alignWithLabel: true } },
    ],
    yAxis: [
      { scale: true, gridIndex: 0, splitLine: { lineStyle: { color: '#2a2d3e' } } },
      { scale: true, gridIndex: 1, splitLine: { show: false }, axisLabel: { show: false } },
    ],
    dataZoom: [{ type: 'inside', xAxisIndex: [0, 1], start: 60, end: 100 }],
    series: [
      {
        type: 'candlestick',
        data: candles.map(c => [c.open, c.close, c.low, c.high]),
        itemStyle: { color: '#10b981', color0: '#ef4444', borderColor: '#10b981', borderColor0: '#ef4444' },
      },
      {
        type: 'bar',
        xAxisIndex: 1, yAxisIndex: 1,
        data: candles.map(c => ({ value: c.volume, itemStyle: { color: c.close >= c.open ? '#10b98150' : '#ef444450' } })),
      },
    ],
    tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
  }

  const isPositive = price.change >= 0

  return (
    <div className="space-y-6 fade-in">
      <div className="bg-dark-card rounded-xl border border-dark-border p-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold text-white">TSLA</h1>
              <span className="text-sm text-gray-400">Tesla, Inc.</span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-white">${price.close?.toFixed(2)}</span>
              <span className={`text-lg font-semibold ${isPositive ? 'text-success' : 'text-danger'}`}>
                {isPositive ? '+' : ''}{price.change?.toFixed(2)} ({isPositive ? '+' : ''}{price.changePercent?.toFixed(2)}%)
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-success pulse-dot"></span>
            <span>数据日期: {price.date}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <MetricCard label="开盘" value={price.open} prefix="$" />
        <MetricCard label="最高" value={price.high} prefix="$" />
        <MetricCard label="最低" value={price.low} prefix="$" />
        <MetricCard label="昨收" value={price.previousClose} prefix="$" />
        <MetricCard label="成交量" value={price.volume ? (price.volume / 1000000).toFixed(1) : '-'} suffix="M" icon={BarChart3} />
        <MetricCard label="涨跌幅" value={price.changePercent} suffix="%" icon={isPositive ? TrendingUp : TrendingDown} />
      </div>

      <ChartCard title="K线图" subtitle={`过去 ${candles.length} 个交易日`}>
        <div className="h-96">
          <ReactECharts option={chartOption} style={{ height: '100%', width: '100%' }} />
        </div>
      </ChartCard>
    </div>
  )
}
