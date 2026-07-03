import { useRef, useState } from 'react'
import { Upload, Download, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog'
import { Button } from '@/shared/components/ui/button'
import { createStationeryItem } from '@/features/stationery/services/stationeryService'
import { invalidateCache, cacheKeys } from '@/shared/lib/cache'
import { STATIONERY_CATEGORIES } from '@/config/constants'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { TablesInsert } from '@/shared/types/database.types'

type StationeryCategory = (typeof STATIONERY_CATEGORIES)[number]

function normalizeCategory(value: string): StationeryCategory {
  const v = value.trim().toLowerCase()
  return (STATIONERY_CATEGORIES as readonly string[]).includes(v) ? (v as StationeryCategory) : 'other'
}

export function StationeryImport() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(file: File) {
    setBusy(true)
    try {
      const { parseSpreadsheet, pick } = await import('@/shared/lib/importExcel')
      const rows = await parseSpreadsheet(file)
      const items: TablesInsert<'stationery_items'>[] = rows
        .map((row) => ({
          name: pick(row, 'name', 'jina'),
          category: normalizeCategory(pick(row, 'category', 'aina')),
          unit: pick(row, 'unit', 'kipimo') || 'piece',
          current_stock: Number(pick(row, 'current_stock', 'stock', 'kiasi')) || 0,
          min_threshold: Number(pick(row, 'min_threshold', 'threshold', 'kikomo')) || 5,
        }))
        .filter((item) => item.name)

      if (items.length === 0) {
        toast.error(t('common.importFailed'))
        return
      }

      let imported = 0
      for (const item of items) {
        try {
          await createStationeryItem(item)
          imported++
        } catch (err) {
          console.error('[import] row failed', item, err)
        }
      }

      queryClient.invalidateQueries({ queryKey: ['stationery'] })
      await invalidateCache(cacheKeys.stationeryItems)
      toast.success(t('common.imported', { count: imported }))
      setOpen(false)
    } catch (err) {
      console.error(err)
      toast.error(t('common.importFailed'))
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Upload className="h-4 w-4" />
          {t('common.import')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('stationery.importTitle')}</DialogTitle>
          <DialogDescription>{t('stationery.importDesc')}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <Button
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={async () => {
              const { downloadTemplate } = await import('@/shared/lib/importExcel')
              downloadTemplate('stationery-template', ['name', 'category', 'unit', 'current_stock', 'min_threshold'])
            }}
          >
            <Download className="h-4 w-4" />
            {t('common.downloadTemplate')}
          </Button>

          <div
            className="flex cursor-pointer flex-col items-center gap-2 rounded-md border border-dashed border-border px-4 py-8 text-center transition-colors hover:border-primary"
            onClick={() => inputRef.current?.click()}
          >
            {busy ? <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /> : <Upload className="h-6 w-6 text-muted-foreground" />}
            <p className="text-sm text-muted-foreground">{t('common.importSelectFile')}</p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFile(file)
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
