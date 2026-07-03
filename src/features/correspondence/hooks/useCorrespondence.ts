import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  createCorrespondence,
  deleteCorrespondence,
  getCorrespondenceById,
  listCorrespondence,
  updateCorrespondence,
  type ListCorrespondenceParams,
} from '@/features/correspondence/services/correspondenceService'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { TablesInsert, TablesUpdate } from '@/shared/types/database.types'

const QUERY_KEY = 'correspondence'

export function useCorrespondenceList(params: ListCorrespondenceParams) {
  return useQuery({
    queryKey: [QUERY_KEY, 'list', params],
    queryFn: () => listCorrespondence(params),
  })
}

export function useCorrespondenceDetail(id: string | undefined) {
  return useQuery({
    queryKey: [QUERY_KEY, 'detail', id],
    queryFn: () => getCorrespondenceById(id as string),
    enabled: !!id,
  })
}

export function useCreateCorrespondence() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (input: TablesInsert<'correspondence'>) => createCorrespondence(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      toast.success(t('correspondence.saved'))
    },
    onError: () => toast.error(t('correspondence.saveError')),
  })
}

export function useUpdateCorrespondence() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TablesUpdate<'correspondence'> }) =>
      updateCorrespondence(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      toast.success(t('correspondence.updated'))
    },
    onError: () => toast.error(t('correspondence.updateError')),
  })
}

export function useDeleteCorrespondence() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (id: string) => deleteCorrespondence(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      toast.success(t('correspondence.deleted'))
    },
    onError: () => toast.error(t('correspondence.deleteError')),
  })
}
