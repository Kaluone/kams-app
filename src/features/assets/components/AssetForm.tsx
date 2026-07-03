import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { Loader2, Sparkles } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { FileUpload } from '@/shared/components/FileUpload'
import { useProfiles } from '@/shared/hooks/useProfiles'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useCreateAsset, useUpdateAsset } from '@/features/assets/hooks/useAssets'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { STORAGE_BUCKETS, ASSET_CATEGORIES, ASSET_CONDITIONS } from '@/config/constants'
import { useTranslation } from '@/shared/i18n/useTranslation'
import { ScanButton } from '@/shared/components/ScanButton'
import { generateSerial, ASSET_CATEGORY_PREFIX } from '@/shared/lib/utils'
import type { Asset } from '@/shared/types/app.types'

const assetSchema = z.object({
  name: z.string().min(1, 'assets.nameRequired'),
  category: z.enum(['computer', 'printer', 'furniture', 'ac', 'phone', 'other']),
  serial_no: z.string().optional(),
  purchase_date: z.string().optional(),
  purchase_cost: z.string().optional(),
  condition: z.enum(['working', 'needs_repair', 'broken', 'disposed']),
  assigned_to: z.string().optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
})

type AssetFormValues = z.infer<typeof assetSchema>

interface AssetFormProps {
  initialData?: Asset
}

export function AssetForm({ initialData }: AssetFormProps) {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { user } = useAuth()
  const { data: profiles } = useProfiles()
  const { logEvent } = useAuditLog()
  const createMutation = useCreateAsset()
  const updateMutation = useUpdateAsset()
  const [image, setImage] = useState<{ url: string; name: string } | null>(
    initialData?.image_url ? { url: initialData.image_url, name: t('assets.image') } : null
  )
  const [submitting, setSubmitting] = useState(false)
  const isEdit = !!initialData

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<AssetFormValues>({
    resolver: zodResolver(assetSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          category: initialData.category,
          serial_no: initialData.serial_no ?? '',
          purchase_date: initialData.purchase_date ?? '',
          purchase_cost: initialData.purchase_cost != null ? String(initialData.purchase_cost) : '',
          condition: initialData.condition,
          assigned_to: initialData.assigned_to ?? '',
          location: initialData.location ?? '',
          notes: initialData.notes ?? '',
        }
      : { category: 'computer', condition: 'working' },
  })

  async function onSubmit(values: AssetFormValues) {
    if (!user) return
    setSubmitting(true)
    try {
      const payload = {
        ...values,
        purchase_date: values.purchase_date || null,
        purchase_cost: values.purchase_cost ? Number(values.purchase_cost) : null,
        assigned_to: values.assigned_to || null,
        location: values.location || null,
        image_url: image?.url ?? null,
      }

      if (isEdit) {
        await updateMutation.mutateAsync({ id: initialData.id, input: payload })
        await logEvent({
          eventType: 'asset.update',
          tableName: 'assets',
          recordId: initialData.id,
          description: `Mali "${values.name}" imesasishwa`,
        })
        navigate(`/assets/${initialData.id}`)
      } else {
        const created = await createMutation.mutateAsync({ ...payload, created_by: user.id })
        await logEvent({
          eventType: 'asset.create',
          tableName: 'assets',
          recordId: created.id,
          description: `Mali mpya "${values.name}" imesajiliwa`,
        })
        navigate(`/assets/${created.id}`)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">{t('assets.assetName')}</Label>
          <Input id="name" {...register('name')} />
          {errors.name && <p className="text-xs text-destructive">{t(errors.name.message ?? '')}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t('common.category')}</Label>
          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ASSET_CATEGORIES.map((value) => (
                    <SelectItem key={value} value={value}>
                      {t(`enums.assetCategory.${value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="serial_no">{t('assets.serialNo')}</Label>
          <div className="flex items-center gap-2">
            <Input id="serial_no" className="flex-1" {...register('serial_no')} />
            <Button
              type="button"
              variant="outline"
              size="icon"
              title={t('scanner.generateSerial')}
              onClick={() => setValue('serial_no', generateSerial(ASSET_CATEGORY_PREFIX[getValues('category')] ?? 'AST'))}
            >
              <Sparkles className="h-4 w-4" />
            </Button>
            <ScanButton onScan={(code) => setValue('serial_no', code)} />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t('common.status')}</Label>
          <Controller
            control={control}
            name="condition"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ASSET_CONDITIONS.map((value) => (
                    <SelectItem key={value} value={value}>
                      {t(`enums.assetCondition.${value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="purchase_date">{t('assets.purchaseDate')}</Label>
          <Input id="purchase_date" type="date" {...register('purchase_date')} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="purchase_cost">{t('assets.purchaseCost')}</Label>
          <Input id="purchase_cost" type="number" step="0.01" {...register('purchase_cost')} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="location">{t('assets.locationAt')}</Label>
          <Input id="location" {...register('location')} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t('assets.assignedTo')} ({t('common.optional')})</Label>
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
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>{t('assets.image')}</Label>
        <FileUpload
          bucket={STORAGE_BUCKETS.assets}
          accept="image/*"
          maxSizeMb={5}
          allowCapture
          value={image}
          onUploaded={(res) => setImage({ url: res.url, name: res.name })}
          onRemove={() => setImage(null)}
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
          {isEdit ? t('common.saveChanges') : t('assets.register')}
        </Button>
      </div>
    </form>
  )
}
