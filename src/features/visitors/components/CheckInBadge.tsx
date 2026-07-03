import { Badge } from '@/shared/components/ui/badge'
import { useTranslation } from '@/shared/i18n/useTranslation'

interface CheckInBadgeProps {
  checkOutAt: string | null
}

export function CheckInBadge({ checkOutAt }: CheckInBadgeProps) {
  const { t } = useTranslation()
  if (checkOutAt) {
    return (
      <Badge variant="outline" className="border-border bg-muted text-muted-foreground">
        {t('visitors.checkedOut')}
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="border-success/30 bg-success/15 text-success">
      {t('visitors.stillHere')}
    </Badge>
  )
}
