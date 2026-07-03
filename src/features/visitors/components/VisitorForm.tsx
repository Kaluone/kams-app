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
import { useProfiles } from '@/shared/hooks/useProfiles'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useCreateVisitor } from '@/features/visitors/hooks/useVisitors'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { useTranslation } from '@/shared/i18n/useTranslation'
import { ScanButton } from '@/shared/components/ScanButton'

const visitorSchema = z.object({
  full_name: z.string().min(1, 'visitors.fullNameRequired'),
  organization: z.string().optional(),
  phone: z.string().min(7, 'visitors.phoneInvalid'),
  id_number: z.string().optional(),
  visit_purpose: z.string().min(1, 'visitors.purposeRequired'),
  host_user_id: z.string().optional(),
  notes: z.string().optional(),
})

type VisitorFormValues = z.infer<typeof visitorSchema>

export function VisitorForm() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { user } = useAuth()
  const { data: profiles } = useProfiles()
  const { logEvent } = useAuditLog()
  const createMutation = useCreateVisitor()
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<VisitorFormValues>({ resolver: zodResolver(visitorSchema) })

  async function onSubmit(values: VisitorFormValues) {
    if (!user) return
    setSubmitting(true)
    try {
      const host = profiles?.find((p) => p.id === values.host_user_id)
      const created = await createMutation.mutateAsync({
        ...values,
        host_user_id: values.host_user_id || null,
        host_name: host?.full_name ?? null,
        registered_by: user.id,
      })
      await logEvent({
        eventType: 'visitor.check_in',
        tableName: 'visitors',
        recordId: created.id,
        description: `Mgeni "${values.full_name}" amesajiliwa (check-in)`,
      })
      navigate('/visitors')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="full_name">{t('visitors.fullName')}</Label>
          <Input id="full_name" {...register('full_name')} />
          {errors.full_name && <p className="text-xs text-destructive">{t(errors.full_name.message ?? '')}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="organization">{t('visitors.organization')}</Label>
          <Input id="organization" {...register('organization')} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="phone">{t('visitors.phone')}</Label>
          <Input id="phone" {...register('phone')} />
          {errors.phone && <p className="text-xs text-destructive">{t(errors.phone.message ?? '')}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="id_number">{t('visitors.idNumber')}</Label>
          <div className="flex items-center gap-2">
            <Input id="id_number" className="flex-1" {...register('id_number')} />
            <ScanButton onScan={(code) => setValue('id_number', code)} />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="visit_purpose">{t('visitors.purpose')}</Label>
        <Textarea id="visit_purpose" rows={2} {...register('visit_purpose')} />
        {errors.visit_purpose && <p className="text-xs text-destructive">{t(errors.visit_purpose.message ?? '')}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>{t('visitors.host')}</Label>
        <Controller
          control={control}
          name="host_user_id"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger>
                <SelectValue placeholder={t('common.select')} />
              </SelectTrigger>
              <SelectContent>
                {profiles?.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="notes">{t('common.notes')}</Label>
        <Textarea id="notes" rows={2} {...register('notes')} />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => navigate(-1)}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {t('visitors.checkInAction')}
        </Button>
      </div>
    </form>
  )
}
