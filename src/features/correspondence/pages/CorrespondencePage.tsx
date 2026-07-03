import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { ExportMenu } from '@/shared/components/ExportMenu'
import { CorrespondenceTable } from '@/features/correspondence/components/CorrespondenceTable'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { listCorrespondence } from '@/features/correspondence/services/correspondenceService'
import { formatDate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Correspondence } from '@/shared/types/app.types'

export function CorrespondencePage() {
  const navigate = useNavigate()
  const profile = useAuth((s) => s.profile)
  const { t } = useTranslation()
  const canCreate = profile?.role === 'admin' || profile?.role === 'officer'

  return (
    <div>
      <PageHeader
        title={t('correspondence.title')}
        description={t('correspondence.subtitle')}
        actions={
          <>
            <ExportMenu
              filename="correspondence"
              title={t('correspondence.title')}
              columns={[
                { header: t('correspondence.refNo'), accessor: (r: Correspondence) => r.ref_no },
                { header: t('common.type'), accessor: (r) => (r.type === 'incoming' ? t('correspondence.incoming') : t('correspondence.outgoing')) },
                { header: t('correspondence.subject'), accessor: (r) => r.subject },
                { header: t('correspondence.party'), accessor: (r) => r.sender_name || r.recipient_name || '-' },
                { header: t('common.date'), accessor: (r) => formatDate(r.created_at) },
                { header: t('common.status'), accessor: (r) => t(`enums.corrStatus.${r.status}`) },
              ]}
              fetchRows={async () => (await listCorrespondence({ page: 1, pageSize: 10000 })).data}
            />
            {canCreate && (
              <Button onClick={() => navigate('/correspondence/new')}>
                <Plus className="h-4 w-4" />
                {t('correspondence.register')}
              </Button>
            )}
          </>
        }
      />
      <CorrespondenceTable />
    </div>
  )
}
