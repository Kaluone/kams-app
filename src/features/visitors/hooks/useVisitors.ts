import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  checkOutVisitor,
  createVisitor,
  getVisitorById,
  listVisitors,
  type ListVisitorsParams,
} from '@/features/visitors/services/visitorService'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { TablesInsert } from '@/shared/types/database.types'

const QUERY_KEY = 'visitors'

export function useVisitorsList(params: ListVisitorsParams) {
  return useQuery({
    queryKey: [QUERY_KEY, 'list', params],
    queryFn: () => listVisitors(params),
  })
}

export function useVisitorDetail(id: string | undefined) {
  return useQuery({
    queryKey: [QUERY_KEY, 'detail', id],
    queryFn: () => getVisitorById(id as string),
    enabled: !!id,
  })
}

export function useCreateVisitor() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (input: TablesInsert<'visitors'>) => createVisitor(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      toast.success(t('visitors.registered'))
    },
    onError: () => toast.error(t('visitors.registerError')),
  })
}

export function useCheckOutVisitor() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (id: string) => checkOutVisitor(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      toast.success(t('visitors.checkedOutToast'))
    },
    onError: () => toast.error(t('visitors.checkOutError')),
  })
}
