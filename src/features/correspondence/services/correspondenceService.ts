import { supabase } from '@/shared/lib/supabase'
import type { Correspondence } from '@/shared/types/app.types'
import type { TablesInsert, TablesUpdate } from '@/shared/types/database.types'

export interface ListCorrespondenceParams {
  page: number
  pageSize: number
  search?: string
  type?: Correspondence['type']
  status?: Correspondence['status']
  sortColumn?: string
  sortAscending?: boolean
}

export async function listCorrespondence({
  page,
  pageSize,
  search,
  type,
  status,
  sortColumn = 'created_at',
  sortAscending = false,
}: ListCorrespondenceParams): Promise<{ data: Correspondence[]; count: number }> {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase.from('correspondence').select('*', { count: 'exact' })

  if (search) {
    query = query.or(
      `subject.ilike.%${search}%,ref_no.ilike.%${search}%,sender_name.ilike.%${search}%,recipient_name.ilike.%${search}%`
    )
  }
  if (type) query = query.eq('type', type)
  if (status) query = query.eq('status', status)

  query = query.order(sortColumn, { ascending: sortAscending }).range(from, to)

  const { data, error, count } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0 }
}

export async function getCorrespondenceById(id: string): Promise<Correspondence> {
  const { data, error } = await supabase.from('correspondence').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function createCorrespondence(input: TablesInsert<'correspondence'>): Promise<Correspondence> {
  const { data, error } = await supabase.from('correspondence').insert(input).select().single()
  if (error) throw error
  return data
}

export async function updateCorrespondence(
  id: string,
  input: TablesUpdate<'correspondence'>
): Promise<Correspondence> {
  const { data, error } = await supabase.from('correspondence').update(input).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteCorrespondence(id: string): Promise<void> {
  const { error } = await supabase.from('correspondence').delete().eq('id', id)
  if (error) throw error
}
