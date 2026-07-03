import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { SearchBar } from '@/features/documents/components/SearchBar'
import { DocumentGrid } from '@/features/documents/components/DocumentGrid'
import { DocumentBulkUpload } from '@/features/documents/components/DocumentBulkUpload'
import { ExportMenu } from '@/shared/components/ExportMenu'
import { useDocumentsList } from '@/features/documents/hooks/useDocuments'
import { useDocumentSearch } from '@/features/documents/hooks/useDocumentSearch'
import { listDocuments } from '@/features/documents/services/documentService'
import { usePagination } from '@/shared/hooks/usePagination'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { DOCUMENT_CATEGORIES } from '@/config/constants'
import { formatDate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { OfficeDocument } from '@/shared/types/app.types'

export function DocumentsPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { page, setPage, pageSize, reset } = usePagination(1, 12)
  const { search, setSearch, debouncedSearch } = useDocumentSearch()
  const [category, setCategory] = useState<'all' | OfficeDocument['category']>('all')
  const profile = useAuth((s) => s.profile)
  const canUpload = profile?.role === 'admin' || profile?.role === 'officer'

  const { data, isLoading } = useDocumentsList({
    page,
    pageSize,
    search: debouncedSearch || undefined,
    category: category === 'all' ? undefined : category,
  })

  const totalPages = Math.max(1, Math.ceil((data?.count ?? 0) / pageSize))

  return (
    <div>
      <PageHeader
        title={t('documents.title')}
        description={t('documents.subtitle')}
        actions={
          <>
            <ExportMenu
              filename="documents"
              title={t('documents.title')}
              columns={[
                { header: t('documents.docName'), accessor: (r: OfficeDocument) => r.name },
                { header: t('documents.docType'), accessor: (r) => t(`enums.documentCategory.${r.category}`) },
                { header: t('documents.tags'), accessor: (r) => (r.tags ?? []).join(', ') },
                { header: t('documents.uploadedOn'), accessor: (r) => formatDate(r.created_at) },
              ]}
              fetchRows={async () => (await listDocuments({ page: 1, pageSize: 10000 })).data}
            />
            {canUpload && <DocumentBulkUpload />}
            {canUpload && (
              <Button onClick={() => navigate('/documents/new')}>
                <Plus className="h-4 w-4" />
                {t('documents.upload')}
              </Button>
            )}
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v)
            reset()
          }}
        />
        <Select
          value={category}
          onValueChange={(v) => {
            setCategory(v as 'all' | OfficeDocument['category'])
            reset()
          }}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder={t('common.category')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            {DOCUMENT_CATEGORIES.map((value) => (
              <SelectItem key={value} value={value}>
                {t(`enums.documentCategory.${value}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DocumentGrid documents={data?.data ?? []} isLoading={isLoading} />

      {data && data.count > pageSize && (
        <div className="mt-4 flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>
            <ChevronLeft className="h-4 w-4" />
            {t('pagination.prev')}
          </Button>
          <span className="text-sm text-muted-foreground">
            {t('pagination.pageOf', { page, total: totalPages })}
          </span>
          <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= totalPages}>
            {t('pagination.next')}
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
