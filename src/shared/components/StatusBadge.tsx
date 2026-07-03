import { Badge } from '@/shared/components/ui/badge'
import { cn } from '@/shared/lib/utils'

type StatusVariant = 'pending' | 'in_progress' | 'completed' | 'archived' | 'rejected' | 'cancelled' | 'approved' | 'closed' | 'scheduled' | 'working' | 'needs_repair' | 'broken' | 'disposed'

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-warning/15 text-warning border-warning/30',
  scheduled: 'bg-warning/15 text-warning border-warning/30',
  in_progress: 'bg-blue-500/15 text-blue-700 border-blue-500/30',
  working: 'bg-success/15 text-success border-success/30',
  completed: 'bg-success/15 text-success border-success/30',
  approved: 'bg-success/15 text-success border-success/30',
  archived: 'bg-muted text-muted-foreground border-border',
  closed: 'bg-muted text-muted-foreground border-border',
  disposed: 'bg-muted text-muted-foreground border-border',
  rejected: 'bg-destructive/15 text-destructive border-destructive/30',
  cancelled: 'bg-destructive/15 text-destructive border-destructive/30',
  broken: 'bg-destructive/15 text-destructive border-destructive/30',
  needs_repair: 'bg-warning/15 text-warning border-warning/30',
}

interface StatusBadgeProps {
  status: string
  label: string
  className?: string
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn('font-medium', STATUS_STYLES[status as StatusVariant] ?? 'bg-muted text-muted-foreground', className)}
    >
      {label}
    </Badge>
  )
}
