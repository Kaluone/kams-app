import { FileText, Lock, Download, Trash2 } from 'lucide-react'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useDeleteDocument, useLogDocumentAccess } from '@/features/documents/hooks/useDocuments'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { formatDate, truncate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { OfficeDocument } from '@/shared/types/app.types'

export function DocumentCard({ document }: { document: OfficeDocument }) {
  const { t } = useTranslation()
  const user = useAuth((s) => s.user)
  const profile = useAuth((s) => s.profile)
  const logAccess = useLogDocumentAccess()
  const { logEvent } = useAuditLog()
  const deleteMutation = useDeleteDocument()
  const canDelete = profile?.role === 'admin'

  function handleDownload() {
    if (user) logAccess.mutate({ documentId: document.id, accessedBy: user.id, action: 'download' })
    window.open(document.file_url, '_blank')
  }

  async function handleDelete() {
    await deleteMutation.mutateAsync(document.id)
    await logEvent({
      eventType: 'document.delete',
      tableName: 'documents',
      recordId: document.id,
      description: `Hati "${document.name}" imefutwa`,
      oldData: document,
    })
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="h-5 w-5 shrink-0 text-primary" />
            <p className="truncate text-sm font-medium">{truncate(document.name, 40)}</p>
          </div>
          {document.visibility === 'admin_only' && (
            <Lock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline">{t(`enums.documentCategory.${document.category}`)}</Badge>
          {document.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>

        <p className="text-xs text-muted-foreground">{t('documents.uploadedOn')}: {formatDate(document.created_at)}</p>

        <div className="mt-1 flex items-center justify-between">
          <Button size="sm" variant="outline" onClick={handleDownload}>
            <Download className="h-3.5 w-3.5" />
            {t('common.download')}
          </Button>
          {canDelete && (
            <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-destructive" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
