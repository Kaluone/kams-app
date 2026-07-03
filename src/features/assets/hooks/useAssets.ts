import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  addMaintenance,
  createAsset,
  deleteAsset,
  getAssetById,
  listAssets,
  listMaintenance,
  updateAsset,
  type ListAssetsParams,
} from '@/features/assets/services/assetService'
import { invalidateCache, cacheKeys } from '@/shared/lib/cache'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { TablesInsert, TablesUpdate } from '@/shared/types/database.types'

const QUERY_KEY = 'assets'

export function useAssetsList(params: ListAssetsParams) {
  return useQuery({
    queryKey: [QUERY_KEY, 'list', params],
    queryFn: () => listAssets(params),
  })
}

export function useAssetById(id: string | undefined) {
  return useQuery({
    queryKey: [QUERY_KEY, 'detail', id],
    queryFn: () => getAssetById(id as string),
    enabled: !!id,
  })
}

export function useCreateAsset() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (input: TablesInsert<'assets'>) => createAsset(input),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      await invalidateCache(cacheKeys.assetList)
      toast.success(t('assets.savedToast'))
    },
    onError: () => toast.error(t('common.error')),
  })
}

export function useUpdateAsset() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TablesUpdate<'assets'> }) => updateAsset(id, input),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      await invalidateCache(cacheKeys.assetList)
      toast.success(t('assets.updatedToast'))
    },
    onError: () => toast.error(t('common.error')),
  })
}

export function useDeleteAsset() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (id: string) => deleteAsset(id),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      await invalidateCache(cacheKeys.assetList)
      toast.success(t('assets.deletedToast'))
    },
    onError: () => toast.error(t('common.error')),
  })
}

export function useMaintenanceLog(assetId: string | undefined) {
  return useQuery({
    queryKey: ['asset-maintenance', assetId],
    queryFn: () => listMaintenance(assetId as string),
    enabled: !!assetId,
  })
}

export function useAddMaintenance(assetId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (input: Omit<TablesInsert<'asset_maintenance'>, 'asset_id'>) =>
      addMaintenance({ ...input, asset_id: assetId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['asset-maintenance', assetId] })
      toast.success(t('assets.maintenanceAdded'))
    },
    onError: () => toast.error(t('common.error')),
  })
}
