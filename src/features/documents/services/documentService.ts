import { supabase } from '@/shared/lib/supabase'
import type { OfficeDocument } from '@/shared/types/app.types'
import type { TablesInsert } from '@/shared/types/database.types'

export interface ListDocumentsParams {
  page: number
  pageSize: number
  search?: string
  category?: OfficeDocument['category']
  sortColumn?: string
  sortAscending?: boolean
}

export async function listDocuments({
  page,
  pageSize,
  search,
  category,
  sortColumn = 'created_at',
  sortAscending = false,
}: ListDocumentsParams): Promise<{ data: OfficeDocument[]; count: number }> {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase.from('documents').select('*', { count: 'exact' })

  if (search) {
    query = query.or(`name.ilike.%${search}%,tags.cs.{${search}}`)
  }
  if (category) query = query.eq('category', category)

  query = query.order(sortColumn, { ascending: sortAscending }).range(from, to)

  const { data, error, count } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0 }
}

export async function getDocumentById(id: string): Promise<OfficeDocument> {
  const { data, error } = await supabase.from('documents').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function createDocument(input: TablesInsert<'documents'>): Promise<OfficeDocument> {
  const { data, error } = await supabase.from('documents').insert(input).select().single()
  if (error) throw error
  return data
}

export async function deleteDocument(id: string): Promise<void> {
  const { error } = await supabase.from('documents').delete().eq('id', id)
  if (error) throw error
}

export async function logDocumentAccess(documentId: string, accessedBy: string, action: 'view' | 'download') {
  const { error } = await supabase
    .from('document_access_log')
    .insert({ document_id: documentId, accessed_by: accessedBy, action })
  if (error) console.error('[documents] Kushindwa kuandika rekodi ya ufikiaji', error)
}
