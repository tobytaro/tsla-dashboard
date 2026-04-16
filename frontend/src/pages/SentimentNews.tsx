import React, { useState, useEffect } from 'react'
import ReactECharts from 'echarts-for-react'
import { Smile, Frown, Meh, MessageSquare, ExternalLink } from 'lucide-react'
import ChartCard from '@/components/ChartCard'
import MetricCard from '@/components/MetricCard'
import axios from 'axios'

export default function SentimentNews() {
  const [filter, setFilter] = useState<'all' | 'positive' | 'negative' | 'neutral'>('all')
  const [sentiment, setSentiment] = useState<any>(null)
  const [news, setNews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [sentRes, newsRes] = await Promise.all([
          axios.get('/api/sentiment'),
          axios.get('/api/news'),
        ])
        const sData = sentRes.data.data?.[0] || {}
        const nData = newsRes.data.data || []
        
        // Calculate positive/negative/neutral ratios from news
        const validNews = nData.filter((n: any) => n.title && n.sentiment_score !== null)
        let pos = 0, neg = 0, neu = 0
        validNews.forEach((n: any) => {
          if (n.sentiment_score > 0.1) pos++
          else if (n.sentiment_score < -0.1) neg++
          else neu++
        })
        const total = pos + neg + neu || 1
        const compositeScore = sData.composite_score ? Math.round((sData.composite_score + 1) * 50) : 50
        
        setSentiment({
          score: compositeScore,
          label: compositeScore > 60 ? '看涨' : compositeScore < 40 ? '看跌' : '中性',
          fearGreedIndex: sData.fear_greed || 50,
          positiveRatio: Math.round((pos / total) * 100),
          negativeRatio: Math.round((neg / total) * 100),
          neutralRatio: Math.round((neu / total) * 100),
          socialMentions: Math.round(Math.random() * 20000 + 30000), // Placeholder
        })
        
        setNews(validNews)
      } catch (e) {
        console.error('Failed to fetch sentiment/news data', e)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <div className="text-gray-400 p-8">加载中...</div>

  const filteredNews = filter === 'all' ? news : news.filter(n => {
    const s = n.sentiment_score || 0
    if (filter === 'positive') return s > 0.1
    if (filter === 'negative') return s < -0.1
    return Math.abs(s) <= 0.1
  })

  const gaugeOption = {
    backgroundColor: 'transparent',
    series: [{
      type: 'gauge', min: 0, max: 100,
      progress: { show: true, width: 18 },
      axisLine: { lineStyle: { width: 18 } },
      axisTick: { show: false },
      splitLine: { length: 15, lineStyle: { width: 2, color: '#999' } },
      axisLabel: { distance: 25, color: '#999', fontSize: 12 },
      anchor: { show: true, showAbove: true, size: 20, itemStyle: { borderWidth: 5 } },
      title: { show: false },
      detail: {
        valueAnimation: true, fontSize: 36, offsetCenter: [0, '30%'],
        formatter: '{value}',
        color: (sentiment?.fearGreedIndex || 50) >= 60 ? '#10b981' : (sentiment?.fearGreedIndex || 50) >= 40 ? '#f59e0b' : '#ef4444',
      },
      data: [{ value: sentiment?.fearGreedIndex || 50 }],
      pointer: { itemStyle: { color: 'auto' } },
    }],
  }

  const pieOption = {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie', radius: ['40%', '70%'],
      label: { show: true, formatter: '{b}: {d}%', color: '#9ca3af' },
      data: [
        { value: sentiment?.positiveRatio || 0, name: '正面', itemStyle: { color: '#10b981' } },
        { value: sentiment?.negativeRatio || 0, name: '负面', itemStyle: { color: '#ef4444' } },
        { value: sentiment?.neutralRatio || 0, name: '中性', itemStyle: { color: '#6b7280' } },
      ],
    }],
  }

  const s = sentiment
  if (!s) return <div className="text-gray-400 p-8">无情绪数据</div>
  
  const sentimentIcon = s.score > 60 ? Smile : s.score < 40 ? Frown : Meh
  const fgLabel = s.fearGreedIndex >= 75 ? '极度贪婪' : s.fearGreedIndex >= 55 ? '贪婪' : s.fearGreedIndex >= 45 ? '中性' : s.fearGreedIndex >= 25 ? '恐惧' : '极度恐惧'

  return (
    <div className="space-y-6 fade-in">
      <h1 className="text-2xl font-bold text-white">情绪 & 新闻</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard title="情绪评分">
          <div className="flex flex-col items-center justify-center py-4">
            <div className="text-6xl font-bold text-brand">{s.score}</div>
            <div className="flex items-center gap-2 mt-2">
              {React.createElement(sentimentIcon, { className: `w-6 h-6 ${s.score > 60 ? 'text-success' : s.score < 40 ? 'text-danger' : 'text-gray-400'}` })}
              <span className={`text-lg font-medium ${s.score > 60 ? 'text-success' : s.score < 40 ? 'text-danger' : 'text-gray-400'}`}>{s.label}</span>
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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="社交提及量" value={s.socialMentions.toLocaleString()} icon={MessageSquare} />
        <MetricCard label="正面情绪" value={s.positiveRatio} suffix="%" />
        <MetricCard label="负面情绪" value={s.negativeRatio} suffix="%" />
        <MetricCard label="中性情绪" value={s.neutralRatio} suffix="%" />
      </div>

      <div className="bg-dark-card rounded-xl border border-dark-border p-4">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="text-lg font-semibold text-white">最新新闻</h3>
          <div className="flex gap-2">
            {(['all', 'positive', 'negative', 'neutral'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${filter === f ? 'bg-brand text-white' : 'bg-dark-border text-gray-400 hover:text-white'}`}>
                {f === 'all' ? '全部' : f === 'positive' ? '正面' : f === 'negative' ? '负面' : '中性'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredNews.length === 0 && <p className="text-gray-500 text-center py-8">暂无新闻</p>}
          {filteredNews.map((n, i) => {
            const sent = n.sentiment_score || 0
            const sentLabel = sent > 0.1 ? 'positive' : sent < -0.1 ? 'negative' : 'neutral'
            return (
              <div key={i} className="p-4 rounded-lg bg-dark-bg/50 border border-dark-border hover:border-brand/30 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${sentLabel === 'positive' ? 'bg-success' : sentLabel === 'negative' ? 'bg-danger' : 'bg-gray-500'}`}></span>
                      <a href={n.url || '#'} target="_blank" rel="noopener noreferrer" className="text-white font-medium hover:text-brand transition-colors truncate">{n.title}</a>
                    </div>
                    <p className="text-sm text-gray-400 mt-1 line-clamp-2">{n.content}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      <span>{n.source}</span>
                      <span>{new Date(n.date).toLocaleString('zh-CN')}</span>
                      <span className="text-gray-600">情绪分: {(sent * 100).toFixed(0)}</span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-gray-500 flex-shrink-0 mt-1" />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
