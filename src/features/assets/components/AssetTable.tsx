import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { usePagination } from '@/shared/hooks/usePagination'
import { DataTable, type DataTableColumn } from '@/shared/components/DataTable'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { useAssetsList } from '@/features/assets/hooks/useAssets'
import { ASSET_CATEGORIES, ASSET_CONDITIONS } from '@/config/constants'
import { formatCurrency, formatDate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Asset } from '@/shared/types/app.types'

export function AssetTable() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { page, setPage, pageSize, reset } = usePagination()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<'all' | Asset['category']>('all')
  const [condition, setCondition] = useState<'all' | Asset['condition']>('all')
  const debouncedSearch = useDebounce(search)

  const { data, isLoading } = useAssetsList({
    page,
    pageSize,
    search: debouncedSearch || undefined,
    category: category === 'all' ? undefined : category,
    condition: condition === 'all' ? undefined : condition,
  })

  const columns: DataTableColumn<Asset>[] = [
    { key: 'name', header: t('common.name'), render: (row) => <span className="font-medium">{row.name}</span> },
    { key: 'category', header: t('common.category'), render: (row) => t(`enums.assetCategory.${row.category}`) },
    { key: 'serial_no', header: t('assets.serialNo'), render: (row) => row.serial_no || '-' },
    { key: 'location', header: t('assets.location'), render: (row) => row.location || '-' },
    { key: 'purchase_cost', header: t('assets.cost'), render: (row) => formatCurrency(row.purchase_cost) },
    { key: 'purchase_date', header: t('assets.purchaseDate'), render: (row) => formatDate(row.purchase_date) },
    {
      key: 'condition',
      header: t('common.status'),
      render: (row) => <StatusBadge status={row.condition} label={t(`enums.assetCondition.${row.condition}`)} />,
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
      searchPlaceholder={t('assets.searchPlaceholder')}
      enableScan
      onRowClick={(row) => navigate(`/assets/${row.id}`)}
      getRowKey={(row) => row.id}
      emptyTitle={t('assets.empty')}
      emptyDescription={t('assets.emptyDesc')}
      filters={
        <>
          <Select
            value={category}
            onValueChange={(v) => {
              setCategory(v as 'all' | Asset['category'])
              reset()
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t('common.category')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('common.all')}</SelectItem>
              {ASSET_CATEGORIES.map((value) => (
                <SelectItem key={value} value={value}>
                  {t(`enums.assetCategory.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={condition}
            onValueChange={(v) => {
              setCondition(v as 'all' | Asset['condition'])
              reset()
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t('common.status')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('common.all')}</SelectItem>
              {ASSET_CONDITIONS.map((value) => (
                <SelectItem key={value} value={value}>
                  {t(`enums.assetCondition.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </>
      }
    />
  )
}
