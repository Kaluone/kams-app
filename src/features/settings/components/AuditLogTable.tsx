import { DataTable, type DataTableColumn } from '@/shared/components/DataTable'
import { usePagination } from '@/shared/hooks/usePagination'
import { useAuditLogs } from '@/features/settings/hooks/useAuditLogs'
import { formatDateTime } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { AuditLog } from '@/shared/types/app.types'

export function AuditLogTable() {
  const { t } = useTranslation()
  const { page, setPage, pageSize } = usePagination(1, 20)
  const { data, isLoading } = useAuditLogs({ page, pageSize })

  const columns: DataTableColumn<AuditLog>[] = [
    { key: 'created_at', header: t('settings.auditTime'), render: (row) => formatDateTime(row.created_at) },
    { key: 'event_type', header: t('settings.auditEvent'), render: (row) => row.event_type },
    { key: 'table_name', header: t('settings.auditTable'), render: (row) => row.table_name || '-' },
    { key: 'description', header: t('settings.auditDesc'), render: (row) => row.description || '-' },
  ]

  return (
    <DataTable
      columns={columns}
      data={data?.data ?? []}
      totalCount={data?.count ?? 0}
      page={page}
      pageSize={pageSize}
      onPageChange={setPage}
      isLoading={isLoading}
      getRowKey={(row) => row.id}
      emptyTitle={t('settings.noAudit')}
      emptyDescription={t('settings.noAuditDesc')}
    />
  )
}
