import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  createRequest,
  getRequestById,
  listRequests,
  reviewRequest,
  type ListRequestsParams,
} from '@/features/requests/services/requestService'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { TablesInsert } from '@/shared/types/database.types'
import type { OfficeRequest } from '@/shared/types/app.types'

const QUERY_KEY = 'requests'

export function useRequestsList(params: ListRequestsParams) {
  return useQuery({
    queryKey: [QUERY_KEY, 'list', params],
    queryFn: () => listRequests(params),
  })
}

export function useRequestDetail(id: string | undefined) {
  return useQuery({
    queryKey: [QUERY_KEY, 'detail', id],
    queryFn: () => getRequestById(id as string),
    enabled: !!id,
  })
}

export function useCreateRequest() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (input: TablesInsert<'requests'>) => createRequest(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      toast.success(t('requests.submitToast'))
    },
    onError: () => toast.error(t('requests.submitError')),
  })
}

export function useReviewRequest() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (input: { id: string; status: OfficeRequest['status']; reviewNotes: string | null; reviewedBy: string }) =>
      reviewRequest(input as Parameters<typeof reviewRequest>[0]),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      toast.success(t('requests.reviewedToast'))
    },
    onError: () => toast.error(t('requests.reviewError')),
  })
}
