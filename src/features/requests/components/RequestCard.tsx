import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/shared/components/ui/card'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Badge } from '@/shared/components/ui/badge'
import { formatDate, truncate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { OfficeRequest } from '@/shared/types/app.types'

const PRIORITY_STYLES: Record<string, string> = {
  urgent: 'border-destructive/30 bg-destructive/10 text-destructive',
  normal: 'border-border bg-muted text-muted-foreground',
  low: 'border-border bg-muted text-muted-foreground',
}

export function RequestCard({ request }: { request: OfficeRequest }) {
  const navigate = useNavigate()
  const { t } = useTranslation()

  return (
    <Card className="cursor-pointer transition-shadow hover:shadow-md" onClick={() => navigate(`/requests/${request.id}`)}>
      <CardContent className="flex flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium">{request.title}</p>
          <StatusBadge status={request.status} label={t(`enums.requestStatus.${request.status}`)} />
        </div>
        <p className="text-xs text-muted-foreground">{truncate(request.description, 90)}</p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Badge variant="outline">{t(`enums.requestType.${request.type}`)}</Badge>
          <Badge variant="outline" className={PRIORITY_STYLES[request.priority]}>
            {t(`enums.requestPriority.${request.priority}`)}
          </Badge>
          <span className="ml-auto text-xs text-muted-foreground">{formatDate(request.created_at)}</span>
        </div>
      </CardContent>
    </Card>
  )
}
