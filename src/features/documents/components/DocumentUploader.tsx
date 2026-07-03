import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { FileUpload } from '@/shared/components/FileUpload'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useCreateDocument } from '@/features/documents/hooks/useDocuments'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { STORAGE_BUCKETS, DOCUMENT_CATEGORIES } from '@/config/constants'
import { useTranslation } from '@/shared/i18n/useTranslation'

const documentSchema = z.object({
  name: z.string().min(1, 'documents.nameRequired'),
  category: z.enum(['contract', 'memo', 'circular', 'government_letter', 'project', 'admin', 'other']),
  tags: z.string().optional(),
  visibility: z.enum(['all', 'admin_only']),
  notes: z.string().optional(),
})

type DocumentFormValues = z.infer<typeof documentSchema>

export function DocumentUploader() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { user } = useAuth()
  const { logEvent } = useAuditLog()
  const createMutation = useCreateDocument()
  const [file, setFile] = useState<{ url: string; name: string; type: string; size: number } | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<DocumentFormValues>({
    resolver: zodResolver(documentSchema),
    defaultValues: { category: 'admin', visibility: 'all' },
  })

  async function onSubmit(values: DocumentFormValues) {
    if (!user || !file) {
      toast.error(t('documents.selectFile'))
      return
    }
    setSubmitting(true)
    try {
      const tags = values.tags
        ? values.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : []

      const created = await createMutation.mutateAsync({
        name: values.name,
        category: values.category,
        tags,
        visibility: values.visibility,
        notes: values.notes || null,
        file_url: file.url,
        file_type: file.type,
        file_size: file.size,
        uploaded_by: user.id,
      })
      await logEvent({
        eventType: 'document.upload',
        tableName: 'documents',
        recordId: created.id,
        description: `Hati mpya "${values.name}" imepakiwa`,
      })
      navigate('/documents')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <Label>{t('documents.fileLabel')}</Label>
        <FileUpload
          bucket={STORAGE_BUCKETS.documents}
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
          maxSizeMb={50}
          allowCapture
          value={file ? { url: file.url, name: file.name } : null}
          onUploaded={(res) => setFile({ url: res.url, name: res.name, type: res.type, size: res.size })}
          onRemove={() => setFile(null)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">{t('documents.docName')}</Label>
        <Input id="name" {...register('name')} />
        {errors.name && <p className="text-xs text-destructive">{t(errors.name.message ?? '')}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label>{t('documents.docType')}</Label>
          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DOCUMENT_CATEGORIES.map((value) => (
                    <SelectItem key={value} value={value}>
                      {t(`enums.documentCategory.${value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t('documents.accessControl')}</Label>
          <Controller
            control={control}
            name="visibility"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('documents.allUsers')}</SelectItem>
                  <SelectItem value="admin_only">{t('documents.adminOnly')}</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tags">{t('documents.tags')}</Label>
        <Input id="tags" placeholder={t('documents.tagsPlaceholder')} {...register('tags')} />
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
          {t('documents.upload')}
        </Button>
      </div>
    </form>
  )
}
