import { PageHeader } from '@/shared/components/PageHeader'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { UserRoleTable } from '@/features/settings/components/UserRoleTable'
import { AuditLogTable } from '@/features/settings/components/AuditLogTable'
import { AddUserDialog } from '@/features/settings/components/AddUserDialog'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function SettingsPage() {
  const { t } = useTranslation()
  return (
    <div>
      <PageHeader title={t('settings.title')} description={t('settings.subtitle')} />
      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">{t('settings.usersTab')}</TabsTrigger>
          <TabsTrigger value="audit">{t('settings.auditTab')}</TabsTrigger>
        </TabsList>
        <TabsContent value="users">
          <div className="mb-3 flex justify-end">
            <AddUserDialog />
          </div>
          <UserRoleTable />
        </TabsContent>
        <TabsContent value="audit">
          <AuditLogTable />
        </TabsContent>
      </Tabs>
    </div>
  )
}
