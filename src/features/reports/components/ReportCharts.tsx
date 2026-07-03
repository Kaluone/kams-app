import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/shared/components/ui/card'
import { cn } from '@/shared/lib/utils'

/** Distinct chart palette that reads well in both light and dark themes. */
export const CHART_COLORS = {
  amber: '#f59e0b',
  blue: '#3b82f6',
  green: '#22c55e',
  red: '#ef4444',
  gray: '#94a3b8',
  indigo: '#6366f1',
  teal: '#14b8a6',
} as const

export interface Segment {
  label: string
  value: number
  color: string
}

interface DonutChartProps {
  segments: Segment[]
  size?: number
  thickness?: number
  centerValue: number
  centerLabel?: string
}

export function DonutChart({ segments, size = 132, thickness = 16, centerValue, centerLabel }: DonutChartProps) {
  const sum = segments.reduce((acc, s) => acc + s.value, 0)
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth={thickness} />
          {sum > 0 &&
            segments
              .filter((s) => s.value > 0)
              .map((s, i) => {
                const dash = (s.value / sum) * circumference
                const el = (
                  <circle
                    key={i}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={thickness}
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={-offset}
                  />
                )
                offset += dash
                return el
              })}
        </g>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold tabular-nums text-foreground">{centerValue}</span>
        {centerLabel && <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{centerLabel}</span>}
      </div>
    </div>
  )
}

interface DonutCardProps {
  title: string
  icon: LucideIcon
  segments: Segment[]
  centerLabel?: string
}

export function DonutCard({ title, icon: Icon, segments, centerLabel }: DonutCardProps) {
  const total = segments.reduce((acc, s) => acc + s.value, 0)
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-5">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </span>
          <h3 className="text-sm font-semibold">{title}</h3>
        </div>
        <div className="flex items-center gap-4">
          <DonutChart segments={segments} centerValue={total} centerLabel={centerLabel} />
          <ul className="flex flex-1 flex-col gap-1.5">
            {segments.map((s) => (
              <li key={s.label} className="flex items-center gap-2 text-sm">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="flex-1 truncate text-muted-foreground">{s.label}</span>
                <span className="font-semibold tabular-nums">{s.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

interface KpiCardProps {
  icon: LucideIcon
  label: string
  value: string | number
  tone?: 'primary' | 'success' | 'warning' | 'destructive'
  hint?: string
}

const TONE_STYLES: Record<NonNullable<KpiCardProps['tone']>, string> = {
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/15 text-warning',
  destructive: 'bg-destructive/10 text-destructive',
}

export function KpiCard({ icon: Icon, label, value, tone = 'primary', hint }: KpiCardProps) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="flex items-center gap-4 p-5">
        <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', TONE_STYLES[tone])}>
          <Icon className="h-6 w-6" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold tabular-nums text-foreground">{value}</p>
          {hint && <p className="truncate text-xs text-muted-foreground">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  )
}

interface BarListProps {
  items: { name: string; qty: number }[]
}

export function BarList({ items }: BarListProps) {
  const max = Math.max(1, ...items.map((i) => i.qty))
  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item) => (
        <div key={item.name} className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-sm">
            <span className="truncate text-foreground">{item.name}</span>
            <span className="font-semibold tabular-nums">{item.qty}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary/70 to-primary transition-all"
              style={{ width: `${(item.qty / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
