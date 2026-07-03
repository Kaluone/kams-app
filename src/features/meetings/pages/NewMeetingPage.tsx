import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent } from '@/shared/components/ui/card'
import { MeetingForm } from '@/features/meetings/components/MeetingForm'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function NewMeetingPage() {
  const { t } = useTranslation()
  return (
    <div>
      <PageHeader title={t('meetings.scheduleNew')} description={t('meetings.scheduleNewDesc')} />
      <Card>
        <CardContent className="p-5">
          <MeetingForm />
        </CardContent>
      </Card>
    </div>
  )
}
