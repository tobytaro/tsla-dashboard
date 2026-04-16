import { useState } from 'react'
import ReactECharts from 'echarts-for-react'
import { DollarSign, TrendingUp, PieChart, Wallet } from 'lucide-react'
import MetricCard from '@/components/MetricCard'
import ChartCard from '@/components/ChartCard'

const mockFinancials = [
  { period: 'Q1 2024', revenue: 21301, netIncome: 1129, eps: 0.34, grossProfit: 4297, operatingIncome: 1238, freeCashFlow: 2060, grossMargin: 20.2, operatingMargin: 5.8, netMargin: 5.3 },
  { period: 'Q2 2024', revenue: 25500, netIncome: 1478, eps: 0.42, grossProfit: 5142, operatingIncome: 1605, freeCashFlow: 1340, grossMargin: 20.1, operatingMargin: 6.3, netMargin: 5.8 },
  { period: 'Q3 2024', revenue: 25182, netIncome: 2167, eps: 0.62, grossProfit: 5087, operatingIncome: 2720, freeCashFlow: 2740, grossMargin: 20.2, operatingMargin: 10.8, netMargin: 8.6 },
  { period: 'Q4 2024', revenue: 29760, netIncome: 2324, eps: 0.66, grossProfit: 6180, operatingIncome: 2930, freeCashFlow: 3200, grossMargin: 20.8, operatingMargin: 9.8, netMargin: 7.8 },
  { period: 'Q1 2025', revenue: 24500, netIncome: 1680, eps: 0.48, grossProfit: 5020, operatingIncome: 1920, freeCashFlow: 2100, grossMargin: 20.5, operatingMargin: 7.8, netMargin: 6.9 },
]

export default function Financials() {
  const [activeTab, setActiveTab] = useState<'revenue' | 'margins'>('revenue')

  const revenueOption = {
    backgroundColor: 'transparent',
    grid: { left: 60, right: 20, top: 20, bottom: 40 },
    xAxis: { type: 'category', data: mockFinancials.map(f => f.period), axisLabel: { color: '#9ca3af', rotate: 20 } },
    yAxis: { type: 'value', axisLabel: { formatter: '${value}B', color: '#9ca3af' }, splitLine: { lineStyle: { color: '#2a2d3e' } } },
    tooltip: { trigger: 'axis', formatter: (params: any) => `${params[0].name}<br/>营收: $${params[0].value}B<br/>净利润: $${params[0].data.netIncome}B` },
    series: [{
      type: 'bar',
      data: mockFinancials.map(f => ({ value: f.revenue / 1000, netIncome: f.netIncome / 1000, itemStyle: { color: '#6366f1', borderRadius: [4, 4, 0, 0] } })),
      barWidth: '50%',
    }],
  }

  const marginOption = {
    backgroundColor: 'transparent',
    grid: { left: 50, right: 20, top: 20, bottom: 40 },
    xAxis: { type: 'category', data: mockFinancials.map(f => f.period), axisLabel: { color: '#9ca3af', rotate: 20 } },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}%', color: '#9ca3af' }, splitLine: { lineStyle: { color: '#2a2d3e' } } },
    tooltip: { trigger: 'axis' },
    series: [
      { name: '毛利率', type: 'line', data: mockFinancials.map(f => f.grossMargin), smooth: true, lineStyle: { color: '#10b981' }, itemStyle: { color: '#10b981' } },
      { name: '营业利润率', type: 'line', data: mockFinancials.map(f => f.operatingMargin), smooth: true, lineStyle: { color: '#6366f1' }, itemStyle: { color: '#6366f1' } },
      { name: '净利率', type: 'line', data: mockFinancials.map(f => f.netMargin), smooth: true, lineStyle: { color: '#f59e0b' }, itemStyle: { color: '#f59e0b' } },
    ],
    legend: { data: ['毛利率', '营业利润率', '净利率'], textStyle: { color: '#9ca3af' }, bottom: 0 },
  }

  const latest = mockFinancials[mockFinancials.length - 1]

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">财报分析</h1>
      </div>

      {/* Financial Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="营收 (TTM)" value={`$${(latest.revenue / 1000).toFixed(2)}B`} icon={DollarSign} />
        <MetricCard label="净利润" value={`$${(latest.netIncome / 1000).toFixed(2)}B`} icon={TrendingUp} />
        <MetricCard label="毛利率" value={latest.grossMargin} suffix="%" icon={PieChart} />
        <MetricCard label="自由现金流" value={`$${(latest.freeCashFlow / 1000).toFixed(2)}B`} icon={Wallet} />
      </div>

      {/* Chart Tabs */}
      <div className="flex gap-2 mb-2">
        {(['revenue', 'margins'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab ? 'bg-brand text-white' : 'bg-dark-card text-gray-400 hover:text-white'
            }`}
          >
            {tab === 'revenue' ? '营收趋势' : '利润率趋势'}
          </button>
        ))}
      </div>

      <ChartCard title={activeTab === 'revenue' ? '季度营收' : '利润率趋势'}>
        <div className="h-80">
          <ReactECharts option={activeTab === 'revenue' ? revenueOption : marginOption} style={{ height: '100%', width: '100%' }} />
        </div>
      </ChartCard>

      {/* Financial Table */}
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
                <th className="text-right p-3">EPS</th>
                <th className="text-right p-3">毛利率</th>
                <th className="text-right p-3">经营现金流</th>
              </tr>
            </thead>
            <tbody>
              {mockFinancials.map(f => (
                <tr key={f.period} className="border-b border-dark-border/50 hover:bg-dark-border/30 transition-colors">
                  <td className="p-3 font-medium text-white">{f.period}</td>
                  <td className="p-3 text-right">${(f.revenue / 1000).toFixed(1)}B</td>
                  <td className="p-3 text-right">${(f.netIncome / 1000).toFixed(1)}B</td>
                  <td className="p-3 text-right">${f.eps}</td>
                  <td className="p-3 text-right text-success">{f.grossMargin}%</td>
                  <td className="p-3 text-right">${(f.freeCashFlow / 1000).toFixed(1)}B</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
