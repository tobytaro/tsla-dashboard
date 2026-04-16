import type { LucideIcon } from 'lucide-react'

interface MetricCardProps {
  label: string
  value: string | number
  change?: number
  icon?: LucideIcon
  prefix?: string
  suffix?: string
  className?: string
}

export default function MetricCard({
  label,
  value,
  change,
  icon: Icon,
  prefix = '',
  suffix = '',
  className = '',
}: MetricCardProps) {
  const isPositive = change !== undefined && change >= 0

  return (
    <div className={`bg-dark-card rounded-xl border border-dark-border p-4 card-hover ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-400">{label}</span>
        {Icon && <Icon className="w-4 h-4 text-brand" />}
      </div>
      <div className="flex items-end gap-2">
        <span className="text-xl font-bold text-white">
          {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
        </span>
        {change !== undefined && (
          <span className={`text-sm font-medium ${isPositive ? 'text-success' : 'text-danger'}`}>
            {isPositive ? '+' : ''}{change.toFixed(2)}%
          </span>
        )}
      </div>
    </div>
  )
}
