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
import { useCreateRequest } from '@/features/requests/hooks/useRequests'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { REQUEST_TYPES, REQUEST_PRIORITIES } from '@/config/constants'
import { useTranslation } from '@/shared/i18n/useTranslation'

const requestSchema = z.object({
  type: z.enum(['stationery', 'maintenance', 'meeting_room', 'vehicle', 'other']),
  title: z.string().min(1, 'requests.titleRequired'),
  description: z.string().min(1, 'requests.descRequired'),
  priority: z.enum(['low', 'normal', 'urgent']),
})

type RequestFormValues = z.infer<typeof requestSchema>

export function RequestForm() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { user } = useAuth()
  const { logEvent } = useAuditLog()
  const createMutation = useCreateRequest()
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RequestFormValues>({
    resolver: zodResolver(requestSchema),
    defaultValues: { type: 'stationery', priority: 'normal' },
  })

  async function onSubmit(values: RequestFormValues) {
    if (!user) return
    setSubmitting(true)
    try {
      const created = await createMutation.mutateAsync({ ...values, requested_by: user.id })
      await logEvent({
        eventType: 'request.create',
        tableName: 'requests',
        recordId: created.id,
        description: `Ombi jipya "${values.title}" limewasilishwa`,
      })
      navigate('/requests')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label>{t('common.type')}</Label>
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REQUEST_TYPES.map((value) => (
                    <SelectItem key={value} value={value}>
                      {t(`enums.requestType.${value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>{t('requests.priority')}</Label>
          <Controller
            control={control}
            name="priority"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REQUEST_PRIORITIES.map((value) => (
                    <SelectItem key={value} value={value}>
                      {t(`enums.requestPriority.${value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="title">{t('requests.requestTitle')}</Label>
        <Input id="title" {...register('title')} />
        {errors.title && <p className="text-xs text-destructive">{t(errors.title.message ?? '')}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="description">{t('common.description')}</Label>
        <Textarea id="description" rows={4} {...register('description')} />
        {errors.description && <p className="text-xs text-destructive">{t(errors.description.message ?? '')}</p>}
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => navigate(-1)}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {t('common.submit')}
        </Button>
      </div>
    </form>
  )
}
