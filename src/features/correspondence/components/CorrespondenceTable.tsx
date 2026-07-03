import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { usePagination } from '@/shared/hooks/usePagination'
import { DataTable, type DataTableColumn } from '@/shared/components/DataTable'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { useCorrespondenceList } from '@/features/correspondence/hooks/useCorrespondence'
import { CORRESPONDENCE_STATUSES } from '@/config/constants'
import { formatDate, truncate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Correspondence } from '@/shared/types/app.types'

export function CorrespondenceTable() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { page, setPage, pageSize, reset } = usePagination()
  const [search, setSearch] = useState('')
  const [type, setType] = useState<'all' | Correspondence['type']>('all')
  const [status, setStatus] = useState<'all' | Correspondence['status']>('all')
  const [sortColumn, setSortColumn] = useState('created_at')
  const [sortAscending, setSortAscending] = useState(false)
  const debouncedSearch = useDebounce(search)

  const { data, isLoading } = useCorrespondenceList({
    page,
    pageSize,
    search: debouncedSearch || undefined,
    type: type === 'all' ? undefined : (type as Correspondence['type']),
    status: status === 'all' ? undefined : (status as Correspondence['status']),
    sortColumn,
    sortAscending,
  })

  function handleSort(column: string) {
    if (sortColumn === column) {
      setSortAscending((v) => !v)
    } else {
      setSortColumn(column)
      setSortAscending(true)
    }
  }

  const columns: DataTableColumn<Correspondence>[] = [
    { key: 'ref_no', header: t('correspondence.refNo'), sortable: true, render: (row) => <span className="font-medium">{row.ref_no}</span> },
    {
      key: 'type',
      header: t('common.type'),
      render: (row) => (row.type === 'incoming' ? t('correspondence.incoming') : t('correspondence.outgoing')),
    },
    { key: 'subject', header: t('correspondence.subject'), render: (row) => truncate(row.subject, 40) },
    {
      key: 'party',
      header: t('correspondence.party'),
      render: (row) => row.sender_name || row.recipient_name || '-',
    },
    {
      key: 'created_at',
      header: t('common.date'),
      sortable: true,
      render: (row) => formatDate(row.created_at),
    },
    {
      key: 'status',
      header: t('common.status'),
      render: (row) => <StatusBadge status={row.status} label={t(`enums.corrStatus.${row.status}`)} />,
    },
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
      searchPlaceholder={t('correspondence.searchPlaceholder')}
      enableScan
      sortColumn={sortColumn}
      sortAscending={sortAscending}
      onSortChange={handleSort}
      onRowClick={(row) => navigate(`/correspondence/${row.id}`)}
      getRowKey={(row) => row.id}
      emptyTitle={t('correspondence.empty')}
      emptyDescription={t('correspondence.emptyDesc')}
      filters={
        <>
          <Select
            value={type}
            onValueChange={(v) => {
              setType(v as 'all' | Correspondence['type'])
              reset()
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t('common.type')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('common.all')}</SelectItem>
              <SelectItem value="incoming">{t('correspondence.incoming')}</SelectItem>
              <SelectItem value="outgoing">{t('correspondence.outgoing')}</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v as 'all' | Correspondence['status'])
              reset()
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t('common.status')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('common.all')}</SelectItem>
              {CORRESPONDENCE_STATUSES.map((value) => (
                <SelectItem key={value} value={value}>
                  {t(`enums.corrStatus.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </>
      }
    />
  )
}
