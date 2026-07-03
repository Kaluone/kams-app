import { supabase } from '@/shared/lib/supabase'
import type { AuditLog, Profile } from '@/shared/types/app.types'

export async function updateProfileRole(id: string, role: Profile['role']): Promise<Profile> {
  const { data, error } = await supabase.from('profiles').update({ role }).eq('id', id).select().single()
  if (error) throw error
  return data
}

export interface ListAuditLogsParams {
  page: number
  pageSize: number
}

export async function listAuditLogs({ page, pageSize }: ListAuditLogsParams): Promise<{ data: AuditLog[]; count: number }> {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const { data, error, count } = await supabase
    .from('audit_logs')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (error) throw error
  return { data: data ?? [], count: count ?? 0 }
}
