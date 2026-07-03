import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  addActionItem,
  addParticipant,
  deleteActionItem,
  listActionItems,
  listParticipants,
  removeParticipant,
  updateActionItem,
  updateMeetingMinutes,
} from '@/features/meetings/services/meetingService'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { TablesInsert, TablesUpdate } from '@/shared/types/database.types'

export function useParticipants(meetingId: string | undefined) {
  return useQuery({
    queryKey: ['meeting-participants', meetingId],
    queryFn: () => listParticipants(meetingId as string),
    enabled: !!meetingId,
  })
}

export function useAddParticipant(meetingId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (input: Omit<TablesInsert<'meeting_participants'>, 'meeting_id'>) =>
      addParticipant({ ...input, meeting_id: meetingId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['meeting-participants', meetingId] }),
    onError: () => toast.error(t('common.error')),
  })
}

export function useRemoveParticipant(meetingId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (id: string) => removeParticipant(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['meeting-participants', meetingId] }),
    onError: () => toast.error(t('common.error')),
  })
}

export function useActionItems(meetingId: string | undefined) {
  return useQuery({
    queryKey: ['meeting-action-items', meetingId],
    queryFn: () => listActionItems(meetingId as string),
    enabled: !!meetingId,
  })
}

export function useAddActionItem(meetingId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (input: Omit<TablesInsert<'meeting_action_items'>, 'meeting_id'>) =>
      addActionItem({ ...input, meeting_id: meetingId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meeting-action-items', meetingId] })
      toast.success(t('meetings.actionAdded'))
    },
    onError: () => toast.error(t('common.error')),
  })
}

export function useUpdateActionItem(meetingId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TablesUpdate<'meeting_action_items'> }) =>
      updateActionItem(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['meeting-action-items', meetingId] }),
    onError: () => toast.error(t('common.error')),
  })
}

export function useDeleteActionItem(meetingId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (id: string) => deleteActionItem(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['meeting-action-items', meetingId] }),
    onError: () => toast.error(t('common.error')),
  })
}

export function useUpdateMinutes(meetingId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (minutes: string) => updateMeetingMinutes(meetingId, minutes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings', 'detail', meetingId] })
      toast.success(t('meetings.minutesSaved'))
    },
    onError: () => toast.error(t('meetings.minutesError')),
  })
}
