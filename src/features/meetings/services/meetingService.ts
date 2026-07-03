import { supabase } from '@/shared/lib/supabase'
import type { Meeting, MeetingActionItem, MeetingParticipant } from '@/shared/types/app.types'
import type { TablesInsert, TablesUpdate } from '@/shared/types/database.types'

export interface ListMeetingsParams {
  page: number
  pageSize: number
  search?: string
  status?: Meeting['status']
  sortColumn?: string
  sortAscending?: boolean
}

export async function listMeetings({
  page,
  pageSize,
  search,
  status,
  sortColumn = 'date',
  sortAscending = false,
}: ListMeetingsParams): Promise<{ data: Meeting[]; count: number }> {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase.from('meetings').select('*', { count: 'exact' })

  if (search) query = query.or(`title.ilike.%${search}%,venue.ilike.%${search}%`)
  if (status) query = query.eq('status', status)

  query = query.order(sortColumn, { ascending: sortAscending }).range(from, to)

  const { data, error, count } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0 }
}

export async function getMeetingById(id: string): Promise<Meeting> {
  const { data, error } = await supabase.from('meetings').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function createMeeting(input: TablesInsert<'meetings'>): Promise<Meeting> {
  const { data, error } = await supabase.from('meetings').insert(input).select().single()
  if (error) throw error
  return data
}

export async function updateMeeting(id: string, input: TablesUpdate<'meetings'>): Promise<Meeting> {
  const { data, error } = await supabase.from('meetings').update(input).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteMeeting(id: string): Promise<void> {
  const { error } = await supabase.from('meetings').delete().eq('id', id)
  if (error) throw error
}

export async function updateMeetingMinutes(id: string, minutes: string): Promise<Meeting> {
  const { data, error } = await supabase.from('meetings').update({ minutes }).eq('id', id).select().single()
  if (error) throw error
  return data
}

// --- Participants ---

export async function listParticipants(meetingId: string): Promise<MeetingParticipant[]> {
  const { data, error } = await supabase
    .from('meeting_participants')
    .select('*')
    .eq('meeting_id', meetingId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function addParticipant(input: TablesInsert<'meeting_participants'>): Promise<MeetingParticipant> {
  const { data, error } = await supabase.from('meeting_participants').insert(input).select().single()
  if (error) throw error
  return data
}

export async function removeParticipant(id: string): Promise<void> {
  const { error } = await supabase.from('meeting_participants').delete().eq('id', id)
  if (error) throw error
}

// --- Action items ---

export async function listActionItems(meetingId: string): Promise<MeetingActionItem[]> {
  const { data, error } = await supabase
    .from('meeting_action_items')
    .select('*')
    .eq('meeting_id', meetingId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function addActionItem(input: TablesInsert<'meeting_action_items'>): Promise<MeetingActionItem> {
  const { data, error } = await supabase.from('meeting_action_items').insert(input).select().single()
  if (error) throw error
  return data
}

export async function updateActionItem(
  id: string,
  input: TablesUpdate<'meeting_action_items'>
): Promise<MeetingActionItem> {
  const { data, error } = await supabase.from('meeting_action_items').update(input).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteActionItem(id: string): Promise<void> {
  const { error } = await supabase.from('meeting_action_items').delete().eq('id', id)
  if (error) throw error
}
