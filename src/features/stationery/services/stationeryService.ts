import { supabase } from '@/shared/lib/supabase'
import type { StationeryItem, StationeryMovement } from '@/shared/types/app.types'
import type { TablesInsert, TablesUpdate } from '@/shared/types/database.types'

export interface ListStationeryParams {
  page: number
  pageSize: number
  search?: string
  category?: StationeryItem['category']
  lowStockOnly?: boolean
  sortColumn?: string
  sortAscending?: boolean
}

export async function listStationeryItems({
  page,
  pageSize,
  search,
  category,
  sortColumn = 'name',
  sortAscending = true,
}: ListStationeryParams): Promise<{ data: StationeryItem[]; count: number }> {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase.from('stationery_items').select('*', { count: 'exact' })

  if (search) query = query.or(`name.ilike.%${search}%,barcode.ilike.%${search}%`)
  if (category) query = query.eq('category', category)

  query = query.order(sortColumn, { ascending: sortAscending }).range(from, to)

  const { data, error, count } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0 }
}

export async function getStationeryItemById(id: string): Promise<StationeryItem> {
  const { data, error } = await supabase.from('stationery_items').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function createStationeryItem(input: TablesInsert<'stationery_items'>): Promise<StationeryItem> {
  const { data, error } = await supabase.from('stationery_items').insert(input).select().single()
  if (error) throw error
  return data
}

export async function updateStationeryItem(
  id: string,
  input: TablesUpdate<'stationery_items'>
): Promise<StationeryItem> {
  const { data, error } = await supabase.from('stationery_items').update(input).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteStationeryItem(id: string): Promise<void> {
  const { error } = await supabase.from('stationery_items').delete().eq('id', id)
  if (error) throw error
}

export async function getLowStockItems(): Promise<StationeryItem[]> {
  const { data, error } = await supabase.from('stationery_items').select('*').order('name', { ascending: true })
  if (error) throw error
  return (data ?? []).filter((item) => item.current_stock <= item.min_threshold)
}

export async function listMovements(itemId: string): Promise<StationeryMovement[]> {
  const { data, error } = await supabase
    .from('stationery_movements')
    .select('*')
    .eq('item_id', itemId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function addMovement(input: TablesInsert<'stationery_movements'>): Promise<StationeryMovement> {
  const { data, error } = await supabase.from('stationery_movements').insert(input).select().single()
  if (error) throw error
  return data
}
