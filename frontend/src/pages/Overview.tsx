import { useState, useEffect } from 'react'
import ReactECharts from 'echarts-for-react'
import { DollarSign, TrendingUp, TrendingDown, BarChart3, Zap } from 'lucide-react'
import MetricCard from '@/components/MetricCard'
import ChartCard from '@/components/ChartCard'

// Mock data
const mockCandles = (() => {
  const data: { date: string; open: number; high: number; low: number; close: number; volume: number }[] = []
  let base = 340
  for (let i = 0; i < 60; i++) {
    const d = new Date(2025, 0, 15 + i)
    const open = base + (Math.random() - 0.45) * 8
    const close = open + (Math.random() - 0.45) * 10
    const high = Math.max(open, close) + Math.random() * 5
    const low = Math.min(open, close) - Math.random() * 5
    const volume = Math.floor(50000000 + Math.random() * 80000000)
    data.push({
      date: d.toISOString().split('T')[0],
      open: +open.toFixed(2),
      high: +high.toFixed(2),
      low: +low.toFixed(2),
      close: +close.toFixed(2),
      volume,
    })
    base = close
  }
  return data
})()

const mockPrice = {
  symbol: 'TSLA',
  price: 382.45,
  change: 12.34,
  changePercent: 3.33,
  open: 371.20,
  high: 385.60,
  low: 368.90,
  close: 382.45,
  volume: 128450000,
  timestamp: new Date().toISOString(),
  previousClose: 370.11,
}

export default function Overview() {
  const [price] = useState(mockPrice)

  const chartOption = {
    backgroundColor: 'transparent',
    grid: [{ left: 60, right: 30, top: 30, bottom: 60, height: '65%' }, { left: 60, right: 30, bottom: 20, height: '15%', top: '78%' }],
    xAxis: [
      { type: 'category', data: mockCandles.map(c => c.date), gridIndex: 0, axisLabel: { show: false } },
      { type: 'category', data: mockCandles.map(c => c.date), gridIndex: 1, axisTick: { alignWithLabel: true } },
    ],
    yAxis: [
      { scale: true, gridIndex: 0, splitLine: { lineStyle: { color: '#2a2d3e' } } },
      { scale: true, gridIndex: 1, splitLine: { show: false }, axisLabel: { show: false } },
    ],
    dataZoom: [{ type: 'inside', xAxisIndex: [0, 1], start: 60, end: 100 }],
    series: [
      {
        type: 'candlestick',
        data: mockCandles.map(c => [c.open, c.close, c.low, c.high]),
        itemStyle: { color: '#10b981', color0: '#ef4444', borderColor: '#10b981', borderColor0: '#ef4444' },
      },
      {
        type: 'bar',
        xAxisIndex: 1,
        yAxisIndex: 1,
        data: mockCandles.map(c => ({ value: c.volume, itemStyle: { color: c.close >= c.open ? '#10b98150' : '#ef444450' } })),
      },
    ],
    tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Price Header */}
      <div className="bg-dark-card rounded-xl border border-dark-border p-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold text-white">TSLA</h1>
              <span className="text-sm text-gray-400">Tesla, Inc.</span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-white">${price.price.toFixed(2)}</span>
              <span className={`text-lg font-semibold ${price.change >= 0 ? 'text-success' : 'text-danger'}`}>
                {price.change >= 0 ? '+' : ''}{price.change.toFixed(2)} ({price.changePercent >= 0 ? '+' : ''}{price.changePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-success pulse-dot"></span>
            <span>实时数据</span>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <MetricCard label="开盘" value={price.open} prefix="$" />
        <MetricCard label="最高" value={price.high} prefix="$" />
        <MetricCard label="最低" value={price.low} prefix="$" />
        <MetricCard label="昨收" value={price.previousClose} prefix="$" />
        <MetricCard label="成交量" value={(price.volume / 1000000).toFixed(1)} suffix="M" icon={BarChart3} />
        <MetricCard label="涨跌幅" value={price.changePercent} suffix="%" icon={price.change >= 0 ? TrendingUp : TrendingDown} />
      </div>

      {/* Chart */}
      <ChartCard title="K线图" subtitle="过去60个交易日">
        <div className="h-96">
          <ReactECharts option={chartOption} style={{ height: '100%', width: '100%' }} />
        </div>
      </ChartCard>
    </div>
  )
}
