import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar'
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'
import { useProfiles } from '@/shared/hooks/useProfiles'
import { useUpdateProfileRole } from '@/features/settings/hooks/useUserManagement'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { getInitials } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Profile } from '@/shared/types/app.types'

export function UserRoleTable() {
  const { t } = useTranslation()
  const { data: profiles, isLoading } = useProfiles()
  const updateRole = useUpdateProfileRole()
  const currentUser = useAuth((s) => s.user)
  const { logEvent } = useAuditLog()

  async function handleRoleChange(profile: Profile, role: Profile['role']) {
    await updateRole.mutateAsync({ id: profile.id, role })
    await logEvent({
      eventType: 'user.role_change',
      tableName: 'profiles',
      recordId: profile.id,
      description: `Jukumu la "${profile.full_name}" limebadilishwa kuwa ${t(`roles.${role}`)}`,
    })
  }

  if (isLoading) return <LoadingSpinner label={t('common.loading')} className="justify-center py-6" />

  return (
    <div className="rounded-card border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('settings.user')}</TableHead>
            <TableHead>{t('account.email')}</TableHead>
            <TableHead>{t('settings.department')}</TableHead>
            <TableHead>{t('settings.role')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {profiles?.map((profile) => (
            <TableRow key={profile.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Avatar className="h-7 w-7">
                    {profile.avatar_url && <AvatarImage src={profile.avatar_url} alt={profile.full_name} />}
                    <AvatarFallback>{getInitials(profile.full_name)}</AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{profile.full_name}</span>
                </div>
              </TableCell>
              <TableCell>{profile.email}</TableCell>
              <TableCell>{profile.department || '-'}</TableCell>
              <TableCell>
                <Select
                  value={profile.role}
                  onValueChange={(v) => handleRoleChange(profile, v as Profile['role'])}
                  disabled={profile.id === currentUser?.id}
                >
                  <SelectTrigger className="w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(['admin', 'officer', 'viewer'] as const).map((value) => (
                      <SelectItem key={value} value={value}>
                        {t(`roles.${value}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
