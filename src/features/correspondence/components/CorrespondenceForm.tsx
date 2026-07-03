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
import { FileUpload } from '@/shared/components/FileUpload'
import { useProfiles } from '@/shared/hooks/useProfiles'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useCreateCorrespondence, useUpdateCorrespondence } from '@/features/correspondence/hooks/useCorrespondence'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { generateRefNo } from '@/shared/lib/utils'
import { supabase } from '@/shared/lib/supabase'
import { STORAGE_BUCKETS, CORRESPONDENCE_STATUSES } from '@/config/constants'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Correspondence } from '@/shared/types/app.types'

const correspondenceSchema = z.object({
  type: z.enum(['incoming', 'outgoing']),
  subject: z.string().min(1, 'correspondence.subjectRequired'),
  sender_name: z.string().optional(),
  sender_org: z.string().optional(),
  recipient_name: z.string().optional(),
  recipient_org: z.string().optional(),
  date_received: z.string().optional(),
  date_sent: z.string().optional(),
  status: z.enum(['pending', 'in_progress', 'completed', 'archived']),
  assigned_to: z.string().optional(),
  notes: z.string().optional(),
})

type CorrespondenceFormValues = z.infer<typeof correspondenceSchema>

interface CorrespondenceFormProps {
  initialData?: Correspondence
}

export function CorrespondenceForm({ initialData }: CorrespondenceFormProps) {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { data: profiles } = useProfiles()
  const { user } = useAuth()
  const { logEvent } = useAuditLog()
  const createMutation = useCreateCorrespondence()
  const updateMutation = useUpdateCorrespondence()
  const [document, setDocument] = useState<{ url: string; name: string } | null>(
    initialData?.document_url ? { url: initialData.document_url, name: t('correspondence.attachment') } : null
  )
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<CorrespondenceFormValues>({
    resolver: zodResolver(correspondenceSchema),
    defaultValues: initialData
      ? {
          type: initialData.type,
          subject: initialData.subject,
          sender_name: initialData.sender_name ?? '',
          sender_org: initialData.sender_org ?? '',
          recipient_name: initialData.recipient_name ?? '',
          recipient_org: initialData.recipient_org ?? '',
          date_received: initialData.date_received ?? '',
          date_sent: initialData.date_sent ?? '',
          status: initialData.status,
          assigned_to: initialData.assigned_to ?? '',
          notes: initialData.notes ?? '',
        }
      : {
          type: 'incoming',
          status: 'pending',
        },
  })

  const type = watch('type')
  const isEdit = !!initialData

  async function onSubmit(values: CorrespondenceFormValues) {
    if (!user) return
    setSubmitting(true)
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({
          id: initialData.id,
          input: {
            ...values,
            date_received: values.date_received || null,
            date_sent: values.date_sent || null,
            assigned_to: values.assigned_to || null,
            document_url: document?.url ?? null,
          },
        })
        await logEvent({
          eventType: 'correspondence.update',
          tableName: 'correspondence',
          recordId: initialData.id,
          description: `Barua "${values.subject}" imesasishwa`,
        })
        navigate(`/correspondence/${initialData.id}`)
      } else {
        const ref_no = await generateRefNo(supabase)
        const created = await createMutation.mutateAsync({
          ...values,
          ref_no,
          date_received: values.date_received || null,
          date_sent: values.date_sent || null,
          assigned_to: values.assigned_to || null,
          document_url: document?.url ?? null,
          created_by: user.id,
        })
        await logEvent({
          eventType: 'correspondence.create',
          tableName: 'correspondence',
          recordId: created.id,
          description: `Barua mpya "${values.subject}" (${ref_no}) imesajiliwa`,
        })
        navigate(`/correspondence/${created.id}`)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label>{t('correspondence.typeLabel')}</Label>
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange} disabled={isEdit}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="incoming">{t('correspondence.incoming')}</SelectItem>
                  <SelectItem value="outgoing">{t('correspondence.outgoing')}</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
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
                  {CORRESPONDENCE_STATUSES.map((value) => (
                    <SelectItem key={value} value={value}>
                      {t(`enums.corrStatus.${value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="subject">{t('correspondence.subject')}</Label>
        <Input id="subject" {...register('subject')} />
        {errors.subject && <p className="text-xs text-destructive">{t(errors.subject.message ?? '')}</p>}
      </div>

      {type === 'incoming' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sender_name">{t('correspondence.senderName')}</Label>
            <Input id="sender_name" {...register('sender_name')} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sender_org">{t('correspondence.senderOrg')}</Label>
            <Input id="sender_org" {...register('sender_org')} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="date_received">{t('correspondence.dateReceived')}</Label>
            <Input id="date_received" type="date" {...register('date_received')} />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="recipient_name">{t('correspondence.recipientName')}</Label>
            <Input id="recipient_name" {...register('recipient_name')} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="recipient_org">{t('correspondence.recipientOrg')}</Label>
            <Input id="recipient_org" {...register('recipient_org')} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="date_sent">{t('correspondence.dateSent')}</Label>
            <Input id="date_sent" type="date" {...register('date_sent')} />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label>{t('correspondence.assignedTo')} ({t('common.optional')})</Label>
        <Controller
          control={control}
          name="assigned_to"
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
        <Label>{t('correspondence.attachment')}</Label>
        <FileUpload
          bucket={STORAGE_BUCKETS.correspondence}
          accept=".pdf,.jpg,.jpeg,.png"
          maxSizeMb={10}
          allowCapture
          value={document}
          onUploaded={(res) => setDocument({ url: res.url, name: res.name })}
          onRemove={() => setDocument(null)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="notes">{t('common.notes')}</Label>
        <Textarea id="notes" rows={3} {...register('notes')} />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => navigate(-1)}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isEdit ? t('common.saveChanges') : t('correspondence.register')}
        </Button>
      </div>
    </form>
  )
}
