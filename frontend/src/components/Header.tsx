import { Link, useLocation } from 'react-router-dom'
import { TrendingUp, BarChart3, Activity, Newspaper } from 'lucide-react'

const navItems = [
  { path: '/', label: '总览', icon: TrendingUp },
  { path: '/financials', label: '财报', icon: BarChart3 },
  { path: '/technical', label: '技术', icon: Activity },
  { path: '/sentiment', label: '情绪新闻', icon: Newspaper },
]

export default function Header() {
  const location = useLocation()

  return (
    <header className="sticky top-0 z-50 bg-dark-bg/95 backdrop-blur border-b border-dark-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-brand">TSLA</span>
            <span className="text-sm text-gray-400 tracking-wider">Dashboard</span>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map(({ path, label, icon: Icon }) => {
              const active = location.pathname === path
              return (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-brand/20 text-brand'
                      : 'text-gray-400 hover:text-white hover:bg-dark-card'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              )
            })}
          </nav>
        </div>
      </div>
    </header>
  )
}
