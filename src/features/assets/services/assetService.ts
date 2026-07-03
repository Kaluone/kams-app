import { supabase } from '@/shared/lib/supabase'
import type { Asset, AssetMaintenance } from '@/shared/types/app.types'
import type { TablesInsert, TablesUpdate } from '@/shared/types/database.types'

export interface ListAssetsParams {
  page: number
  pageSize: number
  search?: string
  category?: Asset['category']
  condition?: Asset['condition']
  sortColumn?: string
  sortAscending?: boolean
}

export async function listAssets({
  page,
  pageSize,
  search,
  category,
  condition,
  sortColumn = 'created_at',
  sortAscending = false,
}: ListAssetsParams): Promise<{ data: Asset[]; count: number }> {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase.from('assets').select('*', { count: 'exact' })

  if (search) query = query.or(`name.ilike.%${search}%,serial_no.ilike.%${search}%,location.ilike.%${search}%`)
  if (category) query = query.eq('category', category)
  if (condition) query = query.eq('condition', condition)

  query = query.order(sortColumn, { ascending: sortAscending }).range(from, to)

  const { data, error, count } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0 }
}

export async function getAssetById(id: string): Promise<Asset> {
  const { data, error } = await supabase.from('assets').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function createAsset(input: TablesInsert<'assets'>): Promise<Asset> {
  const { data, error } = await supabase.from('assets').insert(input).select().single()
  if (error) throw error
  return data
}

export async function updateAsset(id: string, input: TablesUpdate<'assets'>): Promise<Asset> {
  const { data, error } = await supabase.from('assets').update(input).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteAsset(id: string): Promise<void> {
  const { error } = await supabase.from('assets').delete().eq('id', id)
  if (error) throw error
}

export async function listMaintenance(assetId: string): Promise<AssetMaintenance[]> {
  const { data, error } = await supabase
    .from('asset_maintenance')
    .select('*')
    .eq('asset_id', assetId)
    .order('maintenance_date', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function addMaintenance(input: TablesInsert<'asset_maintenance'>): Promise<AssetMaintenance> {
  const { data, error } = await supabase.from('asset_maintenance').insert(input).select().single()
  if (error) throw error
  return data
}

export async function getAssetConditionCounts(): Promise<Record<Asset['condition'], number>> {
  const { data, error } = await supabase.from('assets').select('condition')
  if (error) throw error
  const counts: Record<Asset['condition'], number> = { working: 0, needs_repair: 0, broken: 0, disposed: 0 }
  for (const row of data ?? []) {
    counts[row.condition] = (counts[row.condition] ?? 0) + 1
  }
  return counts
}
