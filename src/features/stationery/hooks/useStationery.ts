import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  addMovement,
  createStationeryItem,
  deleteStationeryItem,
  getStationeryItemById,
  listMovements,
  listStationeryItems,
  updateStationeryItem,
  type ListStationeryParams,
} from '@/features/stationery/services/stationeryService'
import { invalidateCache, cacheKeys } from '@/shared/lib/cache'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { TablesInsert, TablesUpdate } from '@/shared/types/database.types'

const QUERY_KEY = 'stationery'

export function useStationeryList(params: ListStationeryParams) {
  return useQuery({
    queryKey: [QUERY_KEY, 'list', params],
    queryFn: () => listStationeryItems(params),
  })
}

export function useStationeryItem(id: string | undefined) {
  return useQuery({
    queryKey: [QUERY_KEY, 'detail', id],
    queryFn: () => getStationeryItemById(id as string),
    enabled: !!id,
  })
}

export function useCreateStationeryItem() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (input: TablesInsert<'stationery_items'>) => createStationeryItem(input),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      await invalidateCache(cacheKeys.stationeryItems)
      toast.success(t('stationery.addedToast'))
    },
    onError: () => toast.error(t('common.error')),
  })
}

export function useUpdateStationeryItem() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TablesUpdate<'stationery_items'> }) =>
      updateStationeryItem(id, input),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      await invalidateCache(cacheKeys.stationeryItems)
      toast.success(t('stationery.updatedToast'))
    },
    onError: () => toast.error(t('common.error')),
  })
}

export function useDeleteStationeryItem() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (id: string) => deleteStationeryItem(id),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      await invalidateCache(cacheKeys.stationeryItems)
      toast.success(t('stationery.deletedToast'))
    },
    onError: () => toast.error(t('common.error')),
  })
}

export function useMovements(itemId: string | undefined) {
  return useQuery({
    queryKey: ['stationery-movements', itemId],
    queryFn: () => listMovements(itemId as string),
    enabled: !!itemId,
  })
}

export function useAddMovement(itemId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (input: Omit<TablesInsert<'stationery_movements'>, 'item_id'>) =>
      addMovement({ ...input, item_id: itemId }),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['stationery-movements', itemId] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      await invalidateCache(cacheKeys.stationeryItems)
      toast.success(t('stationery.movementToast'))
    },
    onError: () => toast.error(t('common.error')),
  })
}
