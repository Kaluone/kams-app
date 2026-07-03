import { supabase } from '@/shared/lib/supabase'
import type { OfficeRequest } from '@/shared/types/app.types'
import type { TablesInsert } from '@/shared/types/database.types'

export interface ListRequestsParams {
  page: number
  pageSize: number
  search?: string
  status?: OfficeRequest['status']
  sortColumn?: string
  sortAscending?: boolean
}

export async function listRequests({
  page,
  pageSize,
  search,
  status,
  sortColumn = 'created_at',
  sortAscending = false,
}: ListRequestsParams): Promise<{ data: OfficeRequest[]; count: number }> {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase.from('requests').select('*', { count: 'exact' })

  if (search) {
    query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
  }
  if (status) query = query.eq('status', status)

  query = query.order(sortColumn, { ascending: sortAscending }).range(from, to)

  const { data, error, count } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0 }
}

export async function getRequestById(id: string): Promise<OfficeRequest> {
  const { data, error } = await supabase.from('requests').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function createRequest(input: TablesInsert<'requests'>): Promise<OfficeRequest> {
  const { data, error } = await supabase.from('requests').insert(input).select().single()
  if (error) throw error
  return data
}

interface ReviewRequestInput {
  id: string
  status: 'approved' | 'rejected' | 'closed'
  reviewNotes: string | null
  reviewedBy: string
}

export async function reviewRequest({ id, status, reviewNotes, reviewedBy }: ReviewRequestInput): Promise<OfficeRequest> {
  const { data, error } = await supabase
    .from('requests')
    .update({
      status,
      review_notes: reviewNotes,
      reviewed_by: reviewedBy,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}
