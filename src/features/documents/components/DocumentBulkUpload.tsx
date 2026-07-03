import { useRef, useState } from 'react'
import { UploadCloud, Loader2 } from 'lucide-react'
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
import { supabase } from '@/shared/lib/supabase'
import { createDocument } from '@/features/documents/services/documentService'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { invalidateCache, cacheKeys } from '@/shared/lib/cache'
import { STORAGE_BUCKETS } from '@/config/constants'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function DocumentBulkUpload() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const user = useAuth((s) => s.user)
  const [open, setOpen] = useState(false)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFiles(files: FileList) {
    if (!user) return
    const list = Array.from(files)
    setProgress({ done: 0, total: list.length })
    let imported = 0

    for (const file of list) {
      try {
        const ext = file.name.split('.').pop()
        const path = `${crypto.randomUUID()}.${ext}`
        const { error } = await supabase.storage.from(STORAGE_BUCKETS.documents).upload(path, file)
        if (error) throw error
        const { data } = supabase.storage.from(STORAGE_BUCKETS.documents).getPublicUrl(path)

        await createDocument({
          name: file.name.replace(/\.[^.]+$/, ''),
          category: 'other',
          tags: [],
          file_url: data.publicUrl,
          file_type: file.type || 'application/octet-stream',
          file_size: file.size,
          visibility: 'all',
          uploaded_by: user.id,
        })
        imported++
      } catch (err) {
        console.error('[bulk-upload] failed', file.name, err)
      }
      setProgress((p) => (p ? { ...p, done: p.done + 1 } : p))
    }

    queryClient.invalidateQueries({ queryKey: ['documents'] })
    await invalidateCache(cacheKeys.documentList)
    toast.success(t('common.imported', { count: imported }))
    setProgress(null)
    setOpen(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <UploadCloud className="h-4 w-4" />
          {t('documents.bulkUpload')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('documents.bulkUploadTitle')}</DialogTitle>
          <DialogDescription>{t('documents.bulkUploadDesc')}</DialogDescription>
        </DialogHeader>

        <div
          className="flex cursor-pointer flex-col items-center gap-2 rounded-md border border-dashed border-border px-4 py-10 text-center transition-colors hover:border-primary"
          onClick={() => !progress && inputRef.current?.click()}
        >
          {progress ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                {progress.done} / {progress.total}
              </p>
            </>
          ) : (
            <>
              <UploadCloud className="h-6 w-6 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">{t('documents.bulkUploadDesc')}</p>
            </>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) handleFiles(e.target.files)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
