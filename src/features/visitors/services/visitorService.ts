import { supabase } from '@/shared/lib/supabase'
import type { Visitor } from '@/shared/types/app.types'
import type { TablesInsert } from '@/shared/types/database.types'

export interface ListVisitorsParams {
  page: number
  pageSize: number
  search?: string
  onlyToday?: boolean
  sortColumn?: string
  sortAscending?: boolean
}

export async function listVisitors({
  page,
  pageSize,
  search,
  onlyToday,
  sortColumn = 'check_in_at',
  sortAscending = false,
}: ListVisitorsParams): Promise<{ data: Visitor[]; count: number }> {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase.from('visitors').select('*', { count: 'exact' })

  if (search) {
    query = query.or(`full_name.ilike.%${search}%,organization.ilike.%${search}%,phone.ilike.%${search}%`)
  }
  if (onlyToday) {
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)
    query = query.gte('check_in_at', startOfToday.toISOString())
  }

  query = query.order(sortColumn, { ascending: sortAscending }).range(from, to)

  const { data, error, count } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0 }
}

export async function getVisitorById(id: string): Promise<Visitor> {
  const { data, error } = await supabase.from('visitors').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function createVisitor(input: TablesInsert<'visitors'>): Promise<Visitor> {
  const { data, error } = await supabase.from('visitors').insert(input).select().single()
  if (error) throw error
  return data
}

export async function checkOutVisitor(id: string): Promise<Visitor> {
  const { data, error } = await supabase
    .from('visitors')
    .update({ check_out_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}
