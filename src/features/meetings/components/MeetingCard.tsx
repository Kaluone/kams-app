import { useNavigate } from 'react-router-dom'
import { CalendarClock, MapPin } from 'lucide-react'
import { Card, CardContent } from '@/shared/components/ui/card'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { formatDate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Meeting } from '@/shared/types/app.types'

export function MeetingCard({ meeting }: { meeting: Meeting }) {
  const navigate = useNavigate()
  const { t } = useTranslation()

  return (
    <Card
      className="cursor-pointer transition-shadow hover:shadow-md"
      onClick={() => navigate(`/meetings/${meeting.id}`)}
    >
      <CardContent className="flex flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium">{meeting.title}</p>
          <StatusBadge status={meeting.status} label={t(`enums.meetingStatus.${meeting.status}`)} />
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarClock className="h-3.5 w-3.5" />
          {formatDate(meeting.date)} · {meeting.start_time.slice(0, 5)}
          {meeting.end_time && ` - ${meeting.end_time.slice(0, 5)}`}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          {meeting.venue}
        </div>
      </CardContent>
    </Card>
  )
}
