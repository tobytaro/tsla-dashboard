import { useState, useEffect } from 'react'
import ReactECharts from 'echarts-for-react'
import { DollarSign, TrendingUp, PieChart, Wallet } from 'lucide-react'
import MetricCard from '@/components/MetricCard'
import ChartCard from '@/components/ChartCard'
import axios from 'axios'

export default function Financials() {
  const [activeTab, setActiveTab] = useState<'revenue' | 'margins'>('revenue')
  const [financials, setFinancials] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [incomeRes, balanceRes, cashflowRes] = await Promise.all([
          axios.get('/api/financials/income'),
          axios.get('/api/financials/balance'),
          axios.get('/api/financials/cashflow'),
        ])
        // Parse the financial data from the API
        const incomeData = incomeRes.data.data || []
        const parsed = incomeData
          .map((item: any) => {
            const d = item.data || {}
            const totalRevenue = d['Total Revenue'] || 0
            return {
              period: item.period || 'N/A',
              quarter: d['_quarter'] || '',
              date: d['_date'] || '',
              totalRevenue,
              grossProfit: d['Gross Profit'] || 0,
              operatingIncome: d['Operating Income'] || 0,
              netIncome: d['Net Income'] || 0,
              dilutedEPS: d['Diluted EPS'] || 0,
            }
          })
          .filter(p => p.totalRevenue > 0) // Filter out incomplete quarters
          .sort((a, b) => (a.date || '').localeCompare(b.date || '')) // Sort ascending by date
        // Format for display (convert to billions for readability)
        const formatted = parsed.map(f => ({
          quarter: f.quarter || f.period,
          date: f.date,
          revenueB: (f.totalRevenue / 1e9).toFixed(1),
          netIncomeB: (f.netIncome / 1e9).toFixed(1),
          grossProfitB: (f.grossProfit / 1e9).toFixed(1),
          operatingIncomeB: (f.operatingIncome / 1e9).toFixed(1),
          dilutedEPS: f.dilatedEPS,
          grossMargin: f.totalRevenue > 0 ? ((f.grossProfit / f.totalRevenue) * 100).toFixed(1) : '0',
          netMargin: f.totalRevenue > 0 ? ((f.netIncome / f.totalRevenue) * 100).toFixed(1) : '0',
        })).slice(-8) // Last 8 quarters

        setFinancials(formatted)
      } catch (e) {
        console.error('Failed to fetch financial data', e)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <div className="text-gray-400 p-8">加载中...</div>

  const revenueOption = {
    backgroundColor: 'transparent',
    grid: { left: 60, right: 20, top: 20, bottom: 40 },
    xAxis: { type: 'category', data: financials.map(f => f.quarter), axisLabel: { color: '#9ca3af', rotate: 20 } },
    yAxis: { type: 'value', axisLabel: { formatter: '${value}B', color: '#9ca3af' }, splitLine: { lineStyle: { color: '#2a2d3e' } } },
    tooltip: { trigger: 'axis' },
    series: [{
      type: 'bar',
      data: financials.map(f => ({ value: parseFloat(f.revenueB), itemStyle: { color: '#6366f1', borderRadius: [4, 4, 0, 0] } })),
      barWidth: '50%',
    }],
  }

  const marginOption = {
    backgroundColor: 'transparent',
    grid: { left: 50, right: 20, top: 20, bottom: 40 },
    xAxis: { type: 'category', data: financials.map(f => f.quarter), axisLabel: { color: '#9ca3af', rotate: 20 } },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}%', color: '#9ca3af' }, splitLine: { lineStyle: { color: '#2a2d3e' } } },
    tooltip: { trigger: 'axis' },
    series: [
      { name: '毛利率', type: 'line', data: financials.map(f => parseFloat(f.grossMargin)), smooth: true, lineStyle: { color: '#10b981' }, itemStyle: { color: '#10b981' } },
      { name: '净利率', type: 'line', data: financials.map(f => parseFloat(f.netMargin)), smooth: true, lineStyle: { color: '#f59e0b' }, itemStyle: { color: '#f59e0b' } },
    ],
    legend: { data: ['毛利率', '净利率'], textStyle: { color: '#9ca3af' }, bottom: 0 },
  }

  const latest = financials[0]

  return (
    <div className="space-y-6 fade-in">
      <h1 className="text-2xl font-bold text-white">财报分析</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="最新季度营收" value={latest ? `$${latest.revenueB}B` : '-'} icon={DollarSign} />
        <MetricCard label="最新净利润" value={latest ? `$${latest.netIncomeB}B` : '-'} icon={TrendingUp} />
        <MetricCard label="毛利率" value={latest ? `${latest.grossMargin}` : '-'} suffix="%" icon={PieChart} />
        <MetricCard label="营业利润" value={latest ? `$${latest.operatingIncomeB}B` : '-'} icon={Wallet} />
      </div>

      <div className="flex gap-2 mb-2">
        {(['revenue', 'margins'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab ? 'bg-brand text-white' : 'bg-dark-card text-gray-400 hover:text-white'}`}>
            {tab === 'revenue' ? '营收趋势' : '利润率趋势'}
          </button>
        ))}
      </div>

      <ChartCard title={activeTab === 'revenue' ? '季度营收' : '利润率趋势'}>
        <div className="h-80">
          <ReactECharts option={activeTab === 'revenue' ? revenueOption : marginOption} style={{ height: '100%', width: '100%' }} />
        </div>
      </ChartCard>

      <div className="bg-dark-card rounded-xl border border-dark-border overflow-hidden">
        <div className="p-4 border-b border-dark-border">
          <h3 className="text-lg font-semibold text-white">财务数据明细</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-border text-gray-400">
                <th className="text-left p-3">季度</th>
                <th className="text-right p-3">营收</th>
                <th className="text-right p-3">净利润</th>
                <th className="text-right p-3">毛利率</th>
                <th className="text-right p-3">净利率</th>
              </tr>
            </thead>
            <tbody>
              {financials.map((f, i) => (
                <tr key={i} className="border-b border-dark-border/50 hover:bg-dark-border/30 transition-colors">
                  <td className="p-3 font-medium text-white">{f.quarter}</td>
                  <td className="p-3 text-right">${f.revenueB}B</td>
                  <td className="p-3 text-right">${f.netIncomeB}B</td>
                  <td className="p-3 text-right text-success">{f.grossMargin}%</td>
                  <td className="p-3 text-right">{f.netMargin}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
