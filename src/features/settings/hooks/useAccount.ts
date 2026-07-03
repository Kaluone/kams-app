import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { updateOwnProfile, uploadAvatar } from '@/features/settings/services/accountService'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { invalidateCache, cacheKeys } from '@/shared/lib/cache'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { TablesUpdate } from '@/shared/types/database.types'

export function useUpdateOwnProfile() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  const setProfile = useAuth((s) => s.setProfile)

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TablesUpdate<'profiles'> }) => updateOwnProfile(id, input),
    onSuccess: async (data) => {
      setProfile(data)
      queryClient.invalidateQueries({ queryKey: ['profiles'] })
      await invalidateCache(cacheKeys.profiles)
      toast.success(t('account.saved'))
    },
    onError: () => toast.error(t('account.saveError')),
  })
}

export function useUploadAvatar() {
  const { t } = useTranslation()
  const setProfile = useAuth((s) => s.setProfile)
  const profile = useAuth((s) => s.profile)

  return useMutation({
    mutationFn: async ({ userId, file }: { userId: string; file: File }) => {
      const url = await uploadAvatar(userId, file)
      return updateOwnProfile(userId, { avatar_url: url })
    },
    onSuccess: (data) => {
      if (profile) setProfile(data)
      toast.success(t('account.photoUpdated'))
    },
    onError: () => toast.error(t('common.fileUploadFailed')),
  })
}
