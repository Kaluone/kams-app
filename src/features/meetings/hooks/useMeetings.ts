import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  createMeeting,
  deleteMeeting,
  getMeetingById,
  listMeetings,
  updateMeeting,
  type ListMeetingsParams,
} from '@/features/meetings/services/meetingService'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { TablesInsert, TablesUpdate } from '@/shared/types/database.types'

const QUERY_KEY = 'meetings'

export function useMeetingsList(params: ListMeetingsParams) {
  return useQuery({
    queryKey: [QUERY_KEY, 'list', params],
    queryFn: () => listMeetings(params),
  })
}

export function useMeetingById(id: string | undefined) {
  return useQuery({
    queryKey: [QUERY_KEY, 'detail', id],
    queryFn: () => getMeetingById(id as string),
    enabled: !!id,
  })
}

export function useCreateMeeting() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (input: TablesInsert<'meetings'>) => createMeeting(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      toast.success(t('meetings.scheduledToast'))
    },
    onError: () => toast.error(t('common.error')),
  })
}

export function useUpdateMeeting() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TablesUpdate<'meetings'> }) => updateMeeting(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      toast.success(t('meetings.updatedToast'))
    },
    onError: () => toast.error(t('common.error')),
  })
}

export function useDeleteMeeting() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (id: string) => deleteMeeting(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      toast.success(t('meetings.deletedToast'))
    },
    onError: () => toast.error(t('common.error')),
  })
}
