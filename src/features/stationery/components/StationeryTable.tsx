import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/shared/lib/utils'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { usePagination } from '@/shared/hooks/usePagination'
import { DataTable, type DataTableColumn } from '@/shared/components/DataTable'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Badge } from '@/shared/components/ui/badge'
import { useStationeryList } from '@/features/stationery/hooks/useStationery'
import { STATIONERY_CATEGORIES } from '@/config/constants'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { StationeryItem } from '@/shared/types/app.types'

export function StationeryTable() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { page, setPage, pageSize, reset } = usePagination()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<'all' | StationeryItem['category']>('all')
  const debouncedSearch = useDebounce(search)

  const { data, isLoading } = useStationeryList({
    page,
    pageSize,
    search: debouncedSearch || undefined,
    category: category === 'all' ? undefined : category,
  })

  const columns: DataTableColumn<StationeryItem>[] = [
    { key: 'name', header: t('common.name'), render: (row) => <span className="font-medium">{row.name}</span> },
    { key: 'category', header: t('common.category'), render: (row) => t(`enums.stationeryCategory.${row.category}`) },
    { key: 'unit', header: t('stationery.unitShort'), render: (row) => row.unit },
    {
      key: 'current_stock',
      header: t('stationery.currentStockShort'),
      render: (row) => (
        <span className={cn('font-medium', row.current_stock <= row.min_threshold && 'text-warning')}>
          {row.current_stock}
        </span>
      ),
    },
    { key: 'min_threshold', header: t('stationery.minThresholdShort'), render: (row) => row.min_threshold },
    {
      key: 'status',
      header: t('common.status'),
      render: (row) =>
        row.current_stock <= row.min_threshold ? (
          <Badge variant="outline" className="border-warning/30 bg-warning/15 text-warning">
            {t('stationery.lowStock')}
          </Badge>
        ) : (
          <Badge variant="outline" className="border-success/30 bg-success/15 text-success">
            {t('stationery.okStock')}
          </Badge>
        ),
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
      searchPlaceholder={t('stationery.searchPlaceholder')}
      enableScan
      onRowClick={(row) => navigate(`/stationery/${row.id}`)}
      getRowKey={(row) => row.id}
      emptyTitle={t('stationery.empty')}
      emptyDescription={t('stationery.emptyDesc')}
      filters={
        <Select
          value={category}
          onValueChange={(v) => {
            setCategory(v as 'all' | StationeryItem['category'])
            reset()
          }}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder={t('common.category')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            {STATIONERY_CATEGORIES.map((value) => (
              <SelectItem key={value} value={value}>
                {t(`enums.stationeryCategory.${value}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
    />
  )
}
