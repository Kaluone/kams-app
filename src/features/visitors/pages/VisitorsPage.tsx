import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { ExportMenu } from '@/shared/components/ExportMenu'
import { VisitorTable } from '@/features/visitors/components/VisitorTable'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { listVisitors } from '@/features/visitors/services/visitorService'
import { formatDateTime } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Visitor } from '@/shared/types/app.types'

export function VisitorsPage() {
  const navigate = useNavigate()
  const profile = useAuth((s) => s.profile)
  const { t } = useTranslation()
  const canCreate = profile?.role === 'admin' || profile?.role === 'officer'

  return (
    <div>
      <PageHeader
        title={t('visitors.title')}
        description={t('visitors.subtitle')}
        actions={
          <>
            <ExportMenu
              filename="visitors"
              title={t('visitors.title')}
              columns={[
                { header: t('visitors.fullName'), accessor: (r: Visitor) => r.full_name },
                { header: t('visitors.organization'), accessor: (r) => r.organization || '-' },
                { header: t('visitors.phone'), accessor: (r) => r.phone },
                { header: t('visitors.purpose'), accessor: (r) => r.visit_purpose },
                { header: t('visitors.host'), accessor: (r) => r.host_name || '-' },
                { header: t('visitors.checkInTime'), accessor: (r) => formatDateTime(r.check_in_at) },
                { header: t('visitors.checkOut'), accessor: (r) => (r.check_out_at ? formatDateTime(r.check_out_at) : '-') },
              ]}
              fetchRows={async () => (await listVisitors({ page: 1, pageSize: 10000, onlyToday: false })).data}
            />
            {canCreate && (
              <Button onClick={() => navigate('/visitors/new')}>
                <Plus className="h-4 w-4" />
                {t('visitors.register')}
              </Button>
            )}
          </>
        }
      />
      <VisitorTable />
    </div>
  )
}
