import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { usePagination } from '@/shared/hooks/usePagination'
import { DataTable, type DataTableColumn } from '@/shared/components/DataTable'
import { Button } from '@/shared/components/ui/button'
import { Switch } from '@/shared/components/ui/switch'
import { Label } from '@/shared/components/ui/label'
import { CheckInBadge } from '@/features/visitors/components/CheckInBadge'
import { useVisitorsList, useCheckOutVisitor } from '@/features/visitors/hooks/useVisitors'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { formatDateTime } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Visitor } from '@/shared/types/app.types'

export function VisitorTable() {
  const { t } = useTranslation()
  const { page, setPage, pageSize, reset } = usePagination()
  const [search, setSearch] = useState('')
  const [onlyToday, setOnlyToday] = useState(true)
  const debouncedSearch = useDebounce(search)
  const profile = useAuth((s) => s.profile)
  const { logEvent } = useAuditLog()
  const checkOutMutation = useCheckOutVisitor()

  const canManage = profile?.role === 'admin' || profile?.role === 'officer'

  const { data, isLoading } = useVisitorsList({
    page,
    pageSize,
    search: debouncedSearch || undefined,
    onlyToday,
  })

  async function handleCheckOut(visitor: Visitor) {
    await checkOutMutation.mutateAsync(visitor.id)
    await logEvent({
      eventType: 'visitor.check_out',
      tableName: 'visitors',
      recordId: visitor.id,
      description: `Mgeni "${visitor.full_name}" ametoka (check-out)`,
    })
  }

  const columns: DataTableColumn<Visitor>[] = [
    { key: 'full_name', header: t('visitors.fullName'), render: (row) => <span className="font-medium">{row.full_name}</span> },
    { key: 'organization', header: t('visitors.organization'), render: (row) => row.organization || '-' },
    { key: 'phone', header: t('visitors.phone'), render: (row) => row.phone },
    { key: 'visit_purpose', header: t('visitors.purpose'), render: (row) => row.visit_purpose },
    { key: 'host_name', header: t('visitors.host'), render: (row) => row.host_name || '-' },
    { key: 'check_in_at', header: t('visitors.checkInTime'), render: (row) => formatDateTime(row.check_in_at) },
    { key: 'status', header: t('common.status'), render: (row) => <CheckInBadge checkOutAt={row.check_out_at} /> },
    ...(canManage
      ? [
          {
            key: 'actions',
            header: '',
            render: (row: Visitor) =>
              !row.check_out_at && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleCheckOut(row)
                  }}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t('visitors.checkOut')}
                </Button>
              ),
          },
        ]
      : []),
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
      searchValue={search}
      onSearchChange={(v) => {
        setSearch(v)
        reset()
      }}
      searchPlaceholder={t('visitors.searchPlaceholder')}
      enableScan
      getRowKey={(row) => row.id}
      emptyTitle={t('visitors.empty')}
      emptyDescription={t('visitors.emptyDesc')}
      filters={
        <div className="flex items-center gap-2">
          <Switch
            id="only-today"
            checked={onlyToday}
            onCheckedChange={(v) => {
              setOnlyToday(v)
              reset()
            }}
          />
          <Label htmlFor="only-today" className="cursor-pointer text-sm font-normal">
            {t('visitors.onlyToday')}
          </Label>
        </div>
      }
    />
  )
}
