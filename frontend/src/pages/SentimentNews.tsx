import React, { useState } from 'react'
import ReactECharts from 'echarts-for-react'
import { Smile, Frown, Meh, TrendingUp, TrendingDown, MessageSquare, ExternalLink } from 'lucide-react'
import ChartCard from '@/components/ChartCard'
import MetricCard from '@/components/MetricCard'
import { format } from 'date-fns'

const mockSentiment = {
  score: 72,
  label: '看涨',
  fearGreedIndex: 65,
  socialMentions: 45230,
  positiveRatio: 58,
  negativeRatio: 22,
  neutralRatio: 20,
  timestamp: new Date().toISOString(),
}

const mockNews = [
  { id: '1', title: 'Tesla Q4 Deliveries Beat Expectations, Stock Surges', source: 'Reuters', url: '#', publishedAt: new Date(2025, 3, 15, 10, 30).toISOString(), sentiment: 'positive' as const, summary: 'Tesla reported record quarterly deliveries, beating analyst estimates and sending shares higher in after-hours trading.' },
  { id: '2', title: 'EV Competition Heats Up as Legacy Automakers Ramp Up Production', source: 'Bloomberg', url: '#', publishedAt: new Date(2025, 3, 15, 8, 0).toISOString(), sentiment: 'neutral' as const, summary: 'Traditional car manufacturers are increasing their electric vehicle output, intensifying competition in the EV market.' },
  { id: '3', title: 'Tesla Cybertruck Recall Raises Safety Concerns', source: 'CNBC', url: '#', publishedAt: new Date(2025, 3, 14, 16, 45).toISOString(), sentiment: 'negative' as const, summary: 'NHTSA announces a recall of certain Cybertruck models due to potential safety issues with the accelerator pedal.' },
  { id: '4', title: 'Musk Announces New AI Features for Tesla Vehicles', source: 'TechCrunch', url: '#', publishedAt: new Date(2025, 3, 14, 12, 0).toISOString(), sentiment: 'positive' as const, summary: 'Elon Musk revealed upcoming AI-driven features that will enhance autonomous driving capabilities.' },
  { id: '5', title: 'Tesla Expands Supercharger Network to 60,000 Stations Globally', source: 'Electrek', url: '#', publishedAt: new Date(2025, 3, 13, 14, 20).toISOString(), sentiment: 'positive' as const, summary: 'Tesla reaches a milestone in its charging infrastructure expansion, opening more stations to non-Tesla EVs.' },
  { id: '6', title: 'Analysts Debate Tesla Valuation Amid Market Volatility', source: 'WSJ', url: '#', publishedAt: new Date(2025, 3, 13, 9, 15).toISOString(), sentiment: 'neutral' as const, summary: 'Wall Street analysts remain divided on whether Tesla is overvalued or has room for further growth.' },
]

export default function SentimentNews() {
  const [filter, setFilter] = useState<'all' | 'positive' | 'negative' | 'neutral'>('all')

  const filteredNews = filter === 'all' ? mockNews : mockNews.filter(n => n.sentiment === filter)

  const gaugeOption = {
    backgroundColor: 'transparent',
    series: [{
      type: 'gauge',
      min: 0,
      max: 100,
      progress: { show: true, width: 18 },
      axisLine: { lineStyle: { width: 18 } },
      axisTick: { show: false },
      splitLine: { length: 15, lineStyle: { width: 2, color: '#999' } },
      axisLabel: { distance: 25, color: '#999', fontSize: 12 },
      anchor: { show: true, showAbove: true, size: 20, itemStyle: { borderWidth: 5 } },
      title: { show: false },
      detail: {
        valueAnimation: true,
        fontSize: 36,
        offsetCenter: [0, '30%'],
        formatter: '{value}',
        color: mockSentiment.fearGreedIndex >= 60 ? '#10b981' : mockSentiment.fearGreedIndex >= 40 ? '#f59e0b' : '#ef4444',
      },
      data: [{ value: mockSentiment.fearGreedIndex }],
      pointer: { itemStyle: { color: 'auto' } },
    }],
  }

  const pieOption = {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      label: { show: true, formatter: '{b}: {d}%', color: '#9ca3af' },
      data: [
        { value: mockSentiment.positiveRatio, name: '正面', itemStyle: { color: '#10b981' } },
        { value: mockSentiment.negativeRatio, name: '负面', itemStyle: { color: '#ef4444' } },
        { value: mockSentiment.neutralRatio, name: '中性', itemStyle: { color: '#6b7280' } },
      ],
    }],
  }

  const sentimentIcon = mockSentiment.score > 60 ? Smile : mockSentiment.score < 40 ? Frown : Meh
  const fgLabel = mockSentiment.fearGreedIndex >= 75 ? '极度贪婪' : mockSentiment.fearGreedIndex >= 55 ? '贪婪' : mockSentiment.fearGreedIndex >= 45 ? '中性' : mockSentiment.fearGreedIndex >= 25 ? '恐惧' : '极度恐惧'

  return (
    <div className="space-y-6 fade-in">
      <h1 className="text-2xl font-bold text-white">情绪 & 新闻</h1>

      {/* Sentiment Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard title="情绪评分">
          <div className="flex flex-col items-center justify-center py-4">
            <div className="text-6xl font-bold text-brand">{mockSentiment.score}</div>
            <div className="flex items-center gap-2 mt-2">
              {React.createElement(sentimentIcon, { className: `w-6 h-6 ${mockSentiment.score > 60 ? 'text-success' : mockSentiment.score < 40 ? 'text-danger' : 'text-gray-400'}` })}
              <span className={`text-lg font-medium ${mockSentiment.score > 60 ? 'text-success' : mockSentiment.score < 40 ? 'text-danger' : 'text-gray-400'}`}>{mockSentiment.label}</span>
            </div>
          </div>
        </ChartCard>

        <ChartCard title="恐惧贪婪指数">
          <div className="h-48">
            <ReactECharts option={gaugeOption} style={{ height: '100%', width: '100%' }} />
          </div>
          <p className="text-center text-sm text-gray-400 mt-2">{fgLabel}</p>
        </ChartCard>

        <ChartCard title="情绪分布">
          <div className="h-48">
            <ReactECharts option={pieOption} style={{ height: '100%', width: '100%' }} />
          </div>
        </ChartCard>
      </div>

      {/* Social Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="社交提及量" value={mockSentiment.socialMentions.toLocaleString()} icon={MessageSquare} />
        <MetricCard label="正面情绪" value={mockSentiment.positiveRatio} suffix="%" />
        <MetricCard label="负面情绪" value={mockSentiment.negativeRatio} suffix="%" />
        <MetricCard label="中性情绪" value={mockSentiment.neutralRatio} suffix="%" />
      </div>

      {/* News Section */}
      <div className="bg-dark-card rounded-xl border border-dark-border p-4">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="text-lg font-semibold text-white">最新新闻</h3>
          <div className="flex gap-2">
            {(['all', 'positive', 'negative', 'neutral'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  filter === f ? 'bg-brand text-white' : 'bg-dark-border text-gray-400 hover:text-white'
                }`}
              >
                {f === 'all' ? '全部' : f === 'positive' ? '正面' : f === 'negative' ? '负面' : '中性'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredNews.map(news => (
            <div key={news.id} className="p-4 rounded-lg bg-dark-bg/50 border border-dark-border hover:border-brand/30 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      news.sentiment === 'positive' ? 'bg-success' : news.sentiment === 'negative' ? 'bg-danger' : 'bg-gray-500'
                    }`}></span>
                    <a href={news.url} className="text-white font-medium hover:text-brand transition-colors truncate">{news.title}</a>
                  </div>
                  <p className="text-sm text-gray-400 mt-1 line-clamp-2">{news.summary}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                    <span>{news.source}</span>
                    <span>{format(new Date(news.publishedAt), 'yyyy-MM-dd HH:mm')}</span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-500 flex-shrink-0 mt-1" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
