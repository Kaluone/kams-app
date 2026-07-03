import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { updateProfileRole } from '@/features/settings/services/settingsService'
import { invalidateCache, cacheKeys } from '@/shared/lib/cache'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Profile } from '@/shared/types/app.types'

export function useUpdateProfileRole() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: Profile['role'] }) => updateProfileRole(id, role),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] })
      await invalidateCache(cacheKeys.profiles)
      toast.success(t('settings.roleChanged'))
    },
    onError: () => toast.error(t('settings.roleError')),
  })
}
