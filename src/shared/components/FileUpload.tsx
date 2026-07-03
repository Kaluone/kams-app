import { useRef, useState } from 'react'
import { UploadCloud, FileText, X, Camera } from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '@/shared/lib/supabase'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'

interface FileUploadProps {
  bucket: string
  pathPrefix?: string
  accept?: string
  maxSizeMb?: number
  value?: { url: string; name: string } | null
  onUploaded: (result: { url: string; path: string; name: string; size: number; type: string }) => void
  onRemove?: () => void
  /** Show a "Take photo" button that opens the device camera (document scanning). */
  allowCapture?: boolean
}

export function FileUpload({
  bucket,
  pathPrefix = '',
  accept,
  maxSizeMb = 10,
  value,
  onUploaded,
  onRemove,
  allowCapture = false,
}: FileUploadProps) {
  const { t } = useTranslation()
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)

  async function handleFile(file: File) {
    if (file.size > maxSizeMb * 1024 * 1024) {
      toast.error(t('common.fileTooLarge', { size: maxSizeMb }))
      return
    }

    setUploading(true)
    try {
      const ext = file.name.split('.').pop()
      const path = `${pathPrefix}${crypto.randomUUID()}.${ext}`

      const { error } = await supabase.storage.from(bucket).upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      })
      if (error) throw error

      const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(path)

      onUploaded({
        url: publicUrlData.publicUrl,
        path,
        name: file.name,
        size: file.size,
        type: file.type,
      })
      toast.success(t('common.fileUploaded'))
    } catch (err) {
      console.error(err)
      toast.error(t('common.fileUploadFailed'))
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  if (value) {
    return (
      <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 px-3 py-2 text-sm">
        <div className="flex items-center gap-2 truncate">
          <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
          <a href={value.url} target="_blank" rel="noreferrer" className="truncate text-primary hover:underline">
            {value.name}
          </a>
        </div>
        {onRemove && (
          <button type="button" onClick={onRemove} className="shrink-0 text-muted-foreground hover:text-destructive">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    )
  }

  return (
    <div
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border px-4 py-6 text-center transition-colors hover:border-primary',
        uploading && 'pointer-events-none opacity-60'
      )}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        const file = e.dataTransfer.files?.[0]
        if (file) handleFile(file)
      }}
    >
      <UploadCloud className="h-6 w-6 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">
        {uploading ? t('common.uploading') : t('common.uploadHint')}
      </p>
      <div className="flex items-center gap-2">
        <Button type="button" variant="outline" size="sm" disabled={uploading}>
          {t('common.chooseFile')}
        </Button>
        {allowCapture && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={(e) => {
              e.stopPropagation()
              cameraRef.current?.click()
            }}
          >
            <Camera className="h-4 w-4" />
            {t('scanner.takePhoto')}
          </Button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
        }}
      />
      {allowCapture && (
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFile(file)
          }}
        />
      )}
    </div>
  )
}
