import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useCreateMeeting, useUpdateMeeting } from '@/features/meetings/hooks/useMeetings'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { MEETING_STATUSES } from '@/config/constants'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Meeting } from '@/shared/types/app.types'

const meetingSchema = z.object({
  title: z.string().min(1, 'meetings.titleRequired'),
  date: z.string().min(1, 'meetings.dateRequired'),
  start_time: z.string().min(1, 'meetings.startRequired'),
  end_time: z.string().optional(),
  venue: z.string().min(1, 'meetings.venueRequired'),
  agenda: z.string().optional(),
  status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled']),
})

type MeetingFormValues = z.infer<typeof meetingSchema>

interface MeetingFormProps {
  initialData?: Meeting
}

export function MeetingForm({ initialData }: MeetingFormProps) {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { user } = useAuth()
  const { logEvent } = useAuditLog()
  const createMutation = useCreateMeeting()
  const updateMutation = useUpdateMeeting()
  const [submitting, setSubmitting] = useState(false)
  const isEdit = !!initialData

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<MeetingFormValues>({
    resolver: zodResolver(meetingSchema),
    defaultValues: initialData
      ? {
          title: initialData.title,
          date: initialData.date,
          start_time: initialData.start_time.slice(0, 5),
          end_time: initialData.end_time?.slice(0, 5) ?? '',
          venue: initialData.venue,
          agenda: initialData.agenda ?? '',
          status: initialData.status,
        }
      : { status: 'scheduled' },
  })

  async function onSubmit(values: MeetingFormValues) {
    if (!user) return
    setSubmitting(true)
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({
          id: initialData.id,
          input: { ...values, end_time: values.end_time || null },
        })
        await logEvent({
          eventType: 'meeting.update',
          tableName: 'meetings',
          recordId: initialData.id,
          description: `Mkutano "${values.title}" umesasishwa`,
        })
        navigate(`/meetings/${initialData.id}`)
      } else {
        const created = await createMutation.mutateAsync({
          ...values,
          end_time: values.end_time || null,
          organizer_id: user.id,
          created_by: user.id,
        })
        await logEvent({
          eventType: 'meeting.create',
          tableName: 'meetings',
          recordId: created.id,
          description: `Mkutano mpya "${values.title}" umepangwa`,
        })
        navigate(`/meetings/${created.id}`)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="title">{t('meetings.meetingTitle')}</Label>
        <Input id="title" {...register('title')} />
        {errors.title && <p className="text-xs text-destructive">{t(errors.title.message ?? '')}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="date">{t('common.date')}</Label>
          <Input id="date" type="date" {...register('date')} />
          {errors.date && <p className="text-xs text-destructive">{t(errors.date.message ?? '')}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="start_time">{t('meetings.startTime')}</Label>
          <Input id="start_time" type="time" {...register('start_time')} />
          {errors.start_time && <p className="text-xs text-destructive">{t(errors.start_time.message ?? '')}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="end_time">{t('meetings.endTime')}</Label>
          <Input id="end_time" type="time" {...register('end_time')} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="venue">{t('meetings.venue')}</Label>
          <Input id="venue" {...register('venue')} />
          {errors.venue && <p className="text-xs text-destructive">{t(errors.venue.message ?? '')}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t('common.status')}</Label>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MEETING_STATUSES.map((value) => (
                    <SelectItem key={value} value={value}>
                      {t(`enums.meetingStatus.${value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="agenda">{t('meetings.agenda')}</Label>
        <Textarea id="agenda" rows={4} placeholder={t('meetings.agendaPlaceholder')} {...register('agenda')} />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => navigate(-1)}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isEdit ? t('common.saveChanges') : t('meetings.schedule')}
        </Button>
      </div>
    </form>
  )
}
