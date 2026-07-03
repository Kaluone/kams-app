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
import { useCreateStationeryItem, useUpdateStationeryItem } from '@/features/stationery/hooks/useStationery'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { STATIONERY_CATEGORIES } from '@/config/constants'
import { useTranslation } from '@/shared/i18n/useTranslation'
import { ScanButton } from '@/shared/components/ScanButton'
import { generateSerial } from '@/shared/lib/utils'
import type { StationeryItem } from '@/shared/types/app.types'

const stockSchema = z.object({
  name: z.string().min(1, 'stationery.nameRequired'),
  category: z.enum(['paper', 'pens', 'toner', 'files', 'notebooks', 'other']),
  unit: z.string().min(1, 'stationery.unitRequired'),
  current_stock: z.string().min(1, 'stationery.quantityRequired'),
  min_threshold: z.string().min(1, 'stationery.thresholdRequired'),
  barcode: z.string().optional(),
  notes: z.string().optional(),
})

type StockFormValues = z.infer<typeof stockSchema>

interface StockFormProps {
  initialData?: StationeryItem
}

export function StockForm({ initialData }: StockFormProps) {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { logEvent } = useAuditLog()
  const createMutation = useCreateStationeryItem()
  const updateMutation = useUpdateStationeryItem()
  const [submitting, setSubmitting] = useState(false)
  const isEdit = !!initialData

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<StockFormValues>({
    resolver: zodResolver(stockSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          category: initialData.category,
          unit: initialData.unit,
          current_stock: String(initialData.current_stock),
          min_threshold: String(initialData.min_threshold),
          barcode: initialData.barcode ?? '',
          notes: initialData.notes ?? '',
        }
      : { category: 'paper', unit: 'piece', current_stock: '0', min_threshold: '5', barcode: '' },
  })

  async function onSubmit(values: StockFormValues) {
    setSubmitting(true)
    try {
      const payload = {
        name: values.name,
        category: values.category,
        unit: values.unit,
        current_stock: Number(values.current_stock),
        min_threshold: Number(values.min_threshold),
        barcode: values.barcode || null,
        notes: values.notes || null,
      }

      if (isEdit) {
        await updateMutation.mutateAsync({ id: initialData.id, input: payload })
        await logEvent({
          eventType: 'stationery.update',
          tableName: 'stationery_items',
          recordId: initialData.id,
          description: `Kipengele "${values.name}" kimesasishwa`,
        })
      } else {
        const created = await createMutation.mutateAsync(payload)
        await logEvent({
          eventType: 'stationery.create',
          tableName: 'stationery_items',
          recordId: created.id,
          description: `Kipengele kipya "${values.name}" kimeongezwa`,
        })
      }
      navigate('/stationery')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">{t('stationery.itemName')}</Label>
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
                  {STATIONERY_CATEGORIES.map((value) => (
                    <SelectItem key={value} value={value}>
                      {t(`enums.stationeryCategory.${value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="unit">{t('stationery.unit')}</Label>
          <Input id="unit" {...register('unit')} />
          {errors.unit && <p className="text-xs text-destructive">{t(errors.unit.message ?? '')}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="current_stock">{t('stationery.currentStock')}</Label>
          <Input id="current_stock" type="number" disabled={isEdit} {...register('current_stock')} />
          {isEdit && <p className="text-xs text-muted-foreground">{t('stationery.useMovement')}</p>}
          {errors.current_stock && <p className="text-xs text-destructive">{t(errors.current_stock.message ?? '')}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="min_threshold">{t('stationery.minThreshold')}</Label>
          <Input id="min_threshold" type="number" {...register('min_threshold')} />
          {errors.min_threshold && <p className="text-xs text-destructive">{t(errors.min_threshold.message ?? '')}</p>}
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="barcode">{t('stationery.barcode')}</Label>
          <div className="flex items-center gap-2">
            <Input id="barcode" className="flex-1" {...register('barcode')} />
            <Button
              type="button"
              variant="outline"
              size="icon"
              title={t('scanner.generateSerial')}
              onClick={() => setValue('barcode', generateSerial('STK'))}
            >
              <Sparkles className="h-4 w-4" />
            </Button>
            <ScanButton onScan={(code) => setValue('barcode', code)} />
          </div>
        </div>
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
          {isEdit ? t('common.saveChanges') : t('stationery.addItem')}
        </Button>
      </div>
    </form>
  )
}
