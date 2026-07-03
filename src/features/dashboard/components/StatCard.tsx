import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/shared/components/ui/card'
import { cn } from '@/shared/lib/utils'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: number | string
  tone?: 'default' | 'warning' | 'success'
  isLoading?: boolean
}

const TONE_STYLES: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'bg-primary/10 text-primary',
  warning: 'bg-warning/15 text-warning',
  success: 'bg-success/15 text-success',
}

export function StatCard({ icon: Icon, label, value, tone = 'default', isLoading }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-md', TONE_STYLES[tone])}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs text-muted-foreground">{label}</p>
          <p className="text-[22px] font-semibold leading-tight">{isLoading ? '—' : value}</p>
        </div>
      </CardContent>
    </Card>
  )
}
