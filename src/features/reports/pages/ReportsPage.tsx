import { useMemo, useState } from 'react'
import { Mail, Users, CalendarClock, Boxes, Package, ClipboardList, FolderArchive, Wrench } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent } from '@/shared/components/ui/card'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { EmptyState } from '@/shared/components/EmptyState'
import { ExportMenu } from '@/shared/components/ExportMenu'
import { KpiCard, DonutCard, BarList, CHART_COLORS, type Segment } from '@/features/reports/components/ReportCharts'
import { useReport, getPeriodRange, type ReportPeriod } from '@/features/reports/hooks/useReport'
import { useTranslation } from '@/shared/i18n/useTranslation'
import { formatDate, formatCurrency, cn } from '@/shared/lib/utils'
import {
  CORRESPONDENCE_STATUSES,
  REQUEST_STATUSES,
  ASSET_CONDITIONS,
} from '@/config/constants'
import type { ReportData } from '@/features/reports/services/reportService'

type T = (k: string, v?: Record<string, string | number>) => string

interface FlatRow {
  section: string
  metric: string
  value: string | number
}

const CORR_STATUS_COLOR: Record<string, string> = {
  pending: CHART_COLORS.amber,
  in_progress: CHART_COLORS.blue,
  completed: CHART_COLORS.green,
  archived: CHART_COLORS.gray,
}
const REQUEST_STATUS_COLOR: Record<string, string> = {
  pending: CHART_COLORS.amber,
  approved: CHART_COLORS.green,
  rejected: CHART_COLORS.red,
  closed: CHART_COLORS.gray,
}
const CONDITION_COLOR: Record<string, string> = {
  working: CHART_COLORS.green,
  needs_repair: CHART_COLORS.amber,
  broken: CHART_COLORS.red,
  disposed: CHART_COLORS.gray,
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between py-1 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
  )
}

export function ReportsPage() {
  const { t } = useTranslation()
  const [period, setPeriod] = useState<ReportPeriod>('week')
  const { data, isLoading } = useReport(period)

  const range = getPeriodRange(period)
  const rangeLabel = t('reports.range', { start: formatDate(range.start), end: formatDate(range.end) })

  const flatRows = useMemo<FlatRow[]>(() => {
    if (!data) return []
    const S = (section: string, metric: string, value: string | number): FlatRow => ({ section, metric, value })
    return [
      S(t('reports.stationery'), t('reports.itemsUsed'), data.stationery.used),
      S(t('reports.stationery'), t('reports.itemsAdded'), data.stationery.added),
      S(t('reports.stationery'), t('reports.itemsRemaining'), data.stationery.remaining),
      S(t('reports.stationery'), t('reports.lowStock'), data.stationery.lowStockCount),
      S(t('reports.assets'), t('reports.assetsBroken'), data.assets.broken),
      S(t('reports.assets'), t('reports.assetsNeedsRepair'), data.assets.needsRepair),
      S(t('reports.assets'), t('reports.maintenanceEvents'), data.assets.maintenanceEvents),
      S(t('reports.assets'), t('reports.maintenanceCost'), formatCurrency(data.assets.maintenanceCost)),
      S(t('reports.correspondence'), t('reports.corrTotal'), data.correspondence.total),
      S(t('reports.correspondence'), t('reports.corrIncoming'), data.correspondence.incoming),
      S(t('reports.correspondence'), t('reports.corrOutgoing'), data.correspondence.outgoing),
      S(t('reports.visitors'), t('reports.visitorsTotal'), data.visitors.total),
      S(t('reports.meetings'), t('reports.meetingsTotal'), data.meetings.total),
      S(t('reports.meetings'), t('reports.actionsCompleted'), data.meetings.actionsCompleted),
      S(t('reports.meetings'), t('reports.actionsPending'), data.meetings.actionsPending),
      S(t('reports.requests'), t('reports.requestsTotal'), data.requests.total),
      S(t('reports.documents'), t('reports.documentsUploaded'), data.documents.uploaded),
    ]
  }, [data, t])

  return (
    <div>
      <PageHeader
        title={t('reports.title')}
        description={rangeLabel}
        actions={
          <div className="flex items-center gap-2">
            <div className="flex overflow-hidden rounded-md border border-border">
              {(['week', 'month'] as ReportPeriod[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={cn(
                    'px-3 py-1.5 text-xs font-medium transition-colors',
                    period === p ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-accent'
                  )}
                >
                  {p === 'week' ? t('reports.thisWeek') : t('reports.thisMonth')}
                </button>
              ))}
            </div>
            {data && (
              <ExportMenu<FlatRow>
                filename={`ripoti-${period}`}
                title={`${t('reports.title')} · ${rangeLabel}`}
                columns={[
                  { header: t('reports.section'), accessor: (r) => r.section },
                  { header: t('reports.metric'), accessor: (r) => r.metric },
                  { header: t('reports.value'), accessor: (r) => r.value },
                ]}
                fetchRows={async () => flatRows}
              />
            )}
          </div>
        }
      />

      {isLoading ? (
        <LoadingSpinner fullPage label={t('common.loading')} />
      ) : !data ? (
        <EmptyState title={t('reports.empty')} />
      ) : (
        <ReportBody data={data} t={t} />
      )}
    </div>
  )
}

function ReportBody({ data, t }: { data: ReportData; t: T }) {
  const corrSegments: Segment[] = CORRESPONDENCE_STATUSES.map((s) => ({
    label: t(`enums.corrStatus.${s}`),
    value: data.correspondence.byStatus[s] ?? 0,
    color: CORR_STATUS_COLOR[s],
  }))
  const requestSegments: Segment[] = REQUEST_STATUSES.map((s) => ({
    label: t(`enums.requestStatus.${s}`),
    value: data.requests.byStatus[s] ?? 0,
    color: REQUEST_STATUS_COLOR[s],
  }))
  const conditionSegments: Segment[] = ASSET_CONDITIONS.map((c) => ({
    label: t(`enums.assetCondition.${c}`),
    value: data.assets.conditionBreakdown[c] ?? 0,
    color: CONDITION_COLOR[c],
  }))

  return (
    <div className="flex flex-col gap-4">
      {/* KPI hero row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={Package} tone="primary" label={t('reports.itemsUsed')} value={data.stationery.used} />
        <KpiCard
          icon={Boxes}
          tone="destructive"
          label={t('reports.assetsBroken')}
          value={data.assets.broken + data.assets.needsRepair}
          hint={`${t('reports.assetsBroken')}: ${data.assets.broken} · ${t('reports.assetsNeedsRepair')}: ${data.assets.needsRepair}`}
        />
        <KpiCard icon={ClipboardList} tone="warning" label={t('reports.requestsTotal')} value={data.requests.total} />
        <KpiCard icon={Users} tone="success" label={t('reports.visitorsTotal')} value={data.visitors.total} />
      </div>

      {/* Donut charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <DonutCard title={t('reports.correspondence')} icon={Mail} segments={corrSegments} centerLabel={t('reports.corrTotal')} />
        <DonutCard title={t('reports.requests')} icon={ClipboardList} segments={requestSegments} centerLabel={t('reports.requestsTotal')} />
        <DonutCard title={t('reports.assets')} icon={Boxes} segments={conditionSegments} />
      </div>

      {/* Detail row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="flex flex-col gap-3 p-5">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Package className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-semibold">{t('reports.stationery')}</h3>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-md bg-muted/40 p-3">
                <p className="text-xs text-muted-foreground">{t('reports.itemsUsed')}</p>
                <p className="text-xl font-bold tabular-nums text-primary">{data.stationery.used}</p>
              </div>
              <div className="rounded-md bg-muted/40 p-3">
                <p className="text-xs text-muted-foreground">{t('reports.itemsAdded')}</p>
                <p className="text-xl font-bold tabular-nums">{data.stationery.added}</p>
              </div>
              <div className="rounded-md bg-muted/40 p-3">
                <p className="text-xs text-muted-foreground">{t('reports.itemsRemaining')}</p>
                <p className="text-xl font-bold tabular-nums text-success">{data.stationery.remaining}</p>
              </div>
              <div className="rounded-md bg-muted/40 p-3">
                <p className="text-xs text-muted-foreground">{t('reports.lowStock')}</p>
                <p className="text-xl font-bold tabular-nums text-warning">{data.stationery.lowStockCount}</p>
              </div>
            </div>
            {data.stationery.topUsed.length > 0 && (
              <div className="mt-1 border-t border-border pt-3">
                <p className="mb-2 text-xs font-medium text-muted-foreground">{t('reports.topUsed')}</p>
                <BarList items={data.stationery.topUsed} />
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardContent className="flex flex-col gap-1 p-5">
              <div className="mb-1 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <CalendarClock className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-semibold">{t('reports.meetings')}</h3>
              </div>
              <MiniStat label={t('reports.meetingsTotal')} value={data.meetings.total} />
              <MiniStat label={t('reports.actionsCompleted')} value={data.meetings.actionsCompleted} />
              <MiniStat label={t('reports.actionsPending')} value={data.meetings.actionsPending} />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-1 p-5">
              <div className="mb-1 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Wrench className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-semibold">{t('reports.assets')}</h3>
              </div>
              <MiniStat label={t('reports.maintenanceEvents')} value={data.assets.maintenanceEvents} />
              <MiniStat label={t('reports.maintenanceCost')} value={formatCurrency(data.assets.maintenanceCost)} />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-1 p-5">
              <div className="mb-1 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <FolderArchive className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-semibold">{t('reports.documents')}</h3>
              </div>
              <MiniStat label={t('reports.documentsUploaded')} value={data.documents.uploaded} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
