import { FolderArchive } from 'lucide-react'
import { EmptyState } from '@/shared/components/EmptyState'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { DocumentCard } from '@/features/documents/components/DocumentCard'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { OfficeDocument } from '@/shared/types/app.types'

interface DocumentGridProps {
  documents: OfficeDocument[]
  isLoading?: boolean
}

export function DocumentGrid({ documents, isLoading }: DocumentGridProps) {
  const { t } = useTranslation()

  if (isLoading) {
    return <LoadingSpinner fullPage label={t('common.loading')} />
  }

  if (documents.length === 0) {
    return (
      <EmptyState
        icon={FolderArchive}
        title={t('documents.empty')}
        description={t('documents.emptyDesc')}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {documents.map((doc) => (
        <DocumentCard key={doc.id} document={doc} />
      ))}
    </div>
  )
}
