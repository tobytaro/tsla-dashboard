import { useState } from 'react'
import ReactECharts from 'echarts-for-react'
import { Activity } from 'lucide-react'
import ChartCard from '@/components/ChartCard'

const mockIndicators = (() => {
  const data: { date: string; close: number; rsi: number; macd: number; macdSignal: number; macdHistogram: number; bollUpper: number; bollMiddle: number; bollLower: number }[] = []
  let price = 340
  let rsi = 50
  let macd = 0
  let macdSignal = 0
  for (let i = 0; i < 120; i++) {
    const d = new Date(2024, 9, 1 + i)
    price += (Math.random() - 0.45) * 6
    rsi = Math.max(15, Math.min(85, rsi + (Math.random() - 0.5) * 10))
    macd += (Math.random() - 0.48) * 0.5
    macdSignal = macdSignal * 0.9 + macd * 0.1
    const bollUpper = price + 15 + Math.random() * 5
    const bollLower = price - 15 - Math.random() * 5
    data.push({
      date: d.toISOString().split('T')[0],
      close: +price.toFixed(2),
      rsi: +rsi.toFixed(2),
      macd: +macd.toFixed(3),
      macdSignal: +macdSignal.toFixed(3),
      macdHistogram: +(macd - macdSignal).toFixed(3),
      bollUpper: +bollUpper.toFixed(2),
      bollMiddle: +price.toFixed(2),
      bollLower: +bollLower.toFixed(2),
    })
  }
  return data
})()

type IndicatorType = 'rsi' | 'macd' | 'boll'

export default function Technical() {
  const [indicator, setIndicator] = useState<IndicatorType>('rsi')

  const mainChartOption = {
    backgroundColor: 'transparent',
    grid: { left: 60, right: 20, top: 20, bottom: 30 },
    xAxis: { type: 'category', data: mockIndicators.map(d => d.date), axisLabel: { color: '#9ca3af' } },
    yAxis: { type: 'value', axisLabel: { color: '#9ca3af' }, splitLine: { lineStyle: { color: '#2a2d3e' } } },
    tooltip: { trigger: 'axis' },
    series: [{
      type: 'line',
      data: mockIndicators.map(d => d.close),
      lineStyle: { color: '#6366f1', width: 2 },
      itemStyle: { color: '#6366f1' },
      showSymbol: false,
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#6366f140' }, { offset: 1, color: '#6366f100' }] } },
    }],
  }

  const rsiOption = {
    backgroundColor: 'transparent',
    grid: { left: 60, right: 20, top: 10, bottom: 30 },
    xAxis: { type: 'category', data: mockIndicators.map(d => d.date), axisLabel: { color: '#9ca3af' } },
    yAxis: { type: 'value', min: 0, max: 100, axisLabel: { color: '#9ca3af' }, splitLine: { lineStyle: { color: '#2a2d3e' } } },
    tooltip: { trigger: 'axis' },
    series: [{
      type: 'line',
      data: mockIndicators.map(d => d.rsi),
      lineStyle: { color: '#f59e0b' },
      itemStyle: { color: '#f59e0b' },
      showSymbol: false,
      markLine: { data: [{ yAxis: 70, lineStyle: { color: '#ef4444', type: 'dashed' } }, { yAxis: 30, lineStyle: { color: '#10b981', type: 'dashed' } }], silent: true },
    }],
  }

  const macdOption = {
    backgroundColor: 'transparent',
    grid: { left: 60, right: 20, top: 10, bottom: 30 },
    xAxis: { type: 'category', data: mockIndicators.map(d => d.date), axisLabel: { color: '#9ca3af' } },
    yAxis: { type: 'value', axisLabel: { color: '#9ca3af' }, splitLine: { lineStyle: { color: '#2a2d3e' } } },
    tooltip: { trigger: 'axis' },
    series: [
      { name: 'MACD', type: 'line', data: mockIndicators.map(d => d.macd), lineStyle: { color: '#6366f1' }, itemStyle: { color: '#6366f1' }, showSymbol: false },
      { name: 'Signal', type: 'line', data: mockIndicators.map(d => d.macdSignal), lineStyle: { color: '#f59e0b' }, itemStyle: { color: '#f59e0b' }, showSymbol: false },
      {
        name: 'Histogram',
        type: 'bar',
        data: mockIndicators.map(d => ({ value: d.macdHistogram, itemStyle: { color: d.macdHistogram >= 0 ? '#10b981' : '#ef4444' } })),
      },
    ],
    legend: { data: ['MACD', 'Signal', 'Histogram'], textStyle: { color: '#9ca3af' }, bottom: 0 },
  }

  const bollOption = {
    backgroundColor: 'transparent',
    grid: { left: 60, right: 20, top: 10, bottom: 30 },
    xAxis: { type: 'category', data: mockIndicators.map(d => d.date), axisLabel: { color: '#9ca3af' } },
    yAxis: { type: 'value', axisLabel: { color: '#9ca3af' }, splitLine: { lineStyle: { color: '#2a2d3e' } } },
    tooltip: { trigger: 'axis' },
    series: [
      { name: '上轨', type: 'line', data: mockIndicators.map(d => d.bollUpper), lineStyle: { color: '#ef4444', type: 'dashed' }, itemStyle: { color: '#ef4444' }, showSymbol: false },
      { name: '中轨', type: 'line', data: mockIndicators.map(d => d.bollMiddle), lineStyle: { color: '#6366f1' }, itemStyle: { color: '#6366f1' }, showSymbol: false },
      { name: '下轨', type: 'line', data: mockIndicators.map(d => d.bollLower), lineStyle: { color: '#10b981', type: 'dashed' }, itemStyle: { color: '#10b981' }, showSymbol: false },
    ],
    legend: { data: ['上轨', '中轨', '下轨'], textStyle: { color: '#9ca3af' }, bottom: 0 },
  }

  const indicators: { key: IndicatorType; label: string }[] = [
    { key: 'rsi', label: 'RSI' },
    { key: 'macd', label: 'MACD' },
    { key: 'boll', label: '布林带' },
  ]

  const optionMap: Record<IndicatorType, any> = { rsi: rsiOption, macd: macdOption, boll: bollOption }

  return (
    <div className="space-y-6 fade-in">
      <h1 className="text-2xl font-bold text-white">技术分析</h1>

      {/* Main Price Chart */}
      <ChartCard title="价格走势" subtitle="收盘价趋势">
        <div className="h-64">
          <ReactECharts option={mainChartOption} style={{ height: '100%', width: '100%' }} />
        </div>
      </ChartCard>

      {/* Indicator Switcher */}
      <div className="flex gap-2">
        {indicators.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setIndicator(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              indicator === key ? 'bg-brand text-white' : 'bg-dark-card text-gray-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Indicator Sub Chart */}
      <ChartCard title={`${indicators.find(i => i.key === indicator)?.label} 指标`}>
        <div className="h-72">
          <ReactECharts option={optionMap[indicator]} style={{ height: '100%', width: '100%' }} />
        </div>
      </ChartCard>
    </div>
  )
}
