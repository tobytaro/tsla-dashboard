import { useState, useEffect } from 'react'
import ReactECharts from 'echarts-for-react'
import ChartCard from '@/components/ChartCard'
import axios from 'axios'

type IndicatorType = 'rsi' | 'macd' | 'boll'

interface TechData {
  date: string; close: number; ma5: number; ma20: number; ma60: number;
  rsi: number; macd: number; macd_signal: number; boll_upper: number; boll_lower: number;
}

export default function Technical() {
  const [indicator, setIndicator] = useState<IndicatorType>('rsi')
  const [data, setData] = useState<TechData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [techRes, priceRes] = await Promise.all([
          axios.get('/api/technical/indicators'),
          axios.get('/api/price', { params: { period: '6mo' } }),
        ])
        // Merge price close with indicators
        const priceMap: Record<string, number> = {}
        for (const p of (priceRes.data.data || [])) {
          priceMap[p.date] = p.close
        }
        const merged: TechData[] = (techRes.data.indicators || []).map((t: any) => ({
          date: t.date,
          close: priceMap[t.date] || 0,
          ma5: t.ma5,
          ma20: t.ma20,
          ma60: t.ma60,
          rsi: t.rsi,
          macd: t.macd,
          macd_signal: t.macd_signal,
          boll_upper: t.boll_upper,
          boll_lower: t.boll_lower,
        })).filter(d => d.close > 0) // Filter out null/zero prices
        setData(merged)
      } catch (e) {
        console.error('Failed to fetch technical data', e)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <div className="text-gray-400 p-8">加载中...</div>
  if (!data.length) return <div className="text-danger p-8">数据加载失败</div>

  const mainChartOption = {
    backgroundColor: 'transparent',
    grid: { left: 60, right: 20, top: 20, bottom: 30 },
    xAxis: { type: 'category', data: data.map(d => d.date), axisLabel: { color: '#9ca3af', rotate: 30 } },
    yAxis: { type: 'value', axisLabel: { color: '#9ca3af' }, splitLine: { lineStyle: { color: '#2a2d3e' } } },
    tooltip: { trigger: 'axis' },
    series: [{
      type: 'line',
      data: data.map(d => d.close),
      name: '收盘价',
      lineStyle: { color: '#6366f1', width: 2 },
      itemStyle: { color: '#6366f1' },
      showSymbol: false,
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#6366f140' }, { offset: 1, color: '#6366f100' }] } },
    }],
  }

  const rsiOption = {
    backgroundColor: 'transparent',
    grid: { left: 60, right: 20, top: 10, bottom: 30 },
    xAxis: { type: 'category', data: data.map(d => d.date), axisLabel: { color: '#9ca3af', rotate: 30 } },
    yAxis: { type: 'value', min: 0, max: 100, axisLabel: { color: '#9ca3af' }, splitLine: { lineStyle: { color: '#2a2d3e' } } },
    tooltip: { trigger: 'axis' },
    series: [{
      type: 'line',
      data: data.map(d => d.rsi),
      lineStyle: { color: '#f59e0b' },
      itemStyle: { color: '#f59e0b' },
      showSymbol: false,
      markLine: {
        data: [
          { yAxis: 70, lineStyle: { color: '#ef4444', type: 'dashed' } },
          { yAxis: 30, lineStyle: { color: '#10b981', type: 'dashed' } },
        ],
        silent: true,
      },
    }],
  }

  const macdOption = {
    backgroundColor: 'transparent',
    grid: { left: 60, right: 20, top: 10, bottom: 30 },
    xAxis: { type: 'category', data: data.map(d => d.date), axisLabel: { color: '#9ca3af', rotate: 30 } },
    yAxis: { type: 'value', axisLabel: { color: '#9ca3af' }, splitLine: { lineStyle: { color: '#2a2d3e' } } },
    tooltip: { trigger: 'axis' },
    series: [
      { name: 'MACD', type: 'line', data: data.map(d => d.macd), lineStyle: { color: '#6366f1' }, itemStyle: { color: '#6366f1' }, showSymbol: false },
      { name: 'Signal', type: 'line', data: data.map(d => d.macd_signal), lineStyle: { color: '#f59e0b' }, itemStyle: { color: '#f59e0b' }, showSymbol: false },
      {
        name: 'Histogram',
        type: 'bar',
        data: data.map(d => {
          const val = d.macd - d.macd_signal
          return { value: val, itemStyle: { color: val >= 0 ? '#10b981' : '#ef4444' } }
        }),
      },
    ],
    legend: { data: ['MACD', 'Signal', 'Histogram'], textStyle: { color: '#9ca3af' }, bottom: 0 },
  }

  const bollOption = {
    backgroundColor: 'transparent',
    grid: { left: 60, right: 20, top: 10, bottom: 30 },
    xAxis: { type: 'category', data: data.map(d => d.date), axisLabel: { color: '#9ca3af', rotate: 30 } },
    yAxis: { type: 'value', axisLabel: { color: '#9ca3af' }, splitLine: { lineStyle: { color: '#2a2d3e' } } },
    tooltip: { trigger: 'axis' },
    series: [
      { name: '上轨', type: 'line', data: data.map(d => d.boll_upper), lineStyle: { color: '#ef4444', type: 'dashed' }, itemStyle: { color: '#ef4444' }, showSymbol: false },
      { name: '中轨(MA20)', type: 'line', data: data.map(d => d.ma20), lineStyle: { color: '#6366f1' }, itemStyle: { color: '#6366f1' }, showSymbol: false },
      { name: '下轨', type: 'line', data: data.map(d => d.boll_lower), lineStyle: { color: '#10b981', type: 'dashed' }, itemStyle: { color: '#10b981' }, showSymbol: false },
    ],
    legend: { data: ['上轨', '中轨(MA20)', '下轨'], textStyle: { color: '#9ca3af' }, bottom: 0 },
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
      <ChartCard title="价格走势" subtitle="收盘价趋势">
        <div className="h-64">
          <ReactECharts option={mainChartOption} style={{ height: '100%', width: '100%' }} />
        </div>
      </ChartCard>
      <div className="flex gap-2">
        {indicators.map(({ key, label }) => (
          <button key={key} onClick={() => setIndicator(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${indicator === key ? 'bg-brand text-white' : 'bg-dark-card text-gray-400 hover:text-white'}`}>
            {label}
          </button>
        ))}
      </div>
      <ChartCard title={`${indicators.find(i => i.key === indicator)?.label} 指标`}>
        <div className="h-72">
          <ReactECharts option={optionMap[indicator]} style={{ height: '100%', width: '100%' }} />
        </div>
      </ChartCard>
    </div>
  )
}
