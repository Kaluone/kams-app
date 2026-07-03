import { useState } from 'react'
import { Download, FileSpreadsheet, FileText, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button } from '@/shared/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import { type ExportColumn } from '@/shared/lib/exportExcel'
import { useTranslation } from '@/shared/i18n/useTranslation'
import { formatDateTime } from '@/shared/lib/utils'

interface ExportMenuProps<T> {
  filename: string
  title: string
  columns: ExportColumn<T>[]
  fetchRows: () => Promise<T[]>
}

export function ExportMenu<T>({ filename, title, columns, fetchRows }: ExportMenuProps<T>) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)

  async function handleExport(kind: 'excel' | 'pdf') {
    setBusy(true)
    try {
      const rows = await fetchRows()
      if (rows.length === 0) {
        toast.error(t('common.error'))
        return
      }
      if (kind === 'excel') {
        const { exportToExcel } = await import('@/shared/lib/exportExcel')
        exportToExcel(filename, columns, rows)
      } else {
        const { exportToPdf } = await import('@/shared/lib/exportPdf')
        await exportToPdf(filename, title, `${title} · ${formatDateTime(new Date())}`, columns, rows)
      }
    } catch (err) {
      console.error(err)
      toast.error(t('common.error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {t('common.export')}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleExport('excel')}>
          <FileSpreadsheet className="h-4 w-4" />
          {t('common.exportExcel')}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport('pdf')}>
          <FileText className="h-4 w-4" />
          {t('common.exportPdf')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
