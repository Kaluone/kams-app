import { supabase } from '@/shared/lib/supabase'
import type { AuditLog, Profile } from '@/shared/types/app.types'

export async function updateProfileRole(id: string, role: Profile['role']): Promise<Profile> {
  const { data, error } = await supabase.from('profiles').update({ role }).eq('id', id).select().single()
  if (error) throw error
  return data
}

export interface CreateUserInput {
  email: string
  password: string
  full_name: string
  role: Profile['role']
  department?: string
}

/**
 * Creates a new staff account via the admin-only `create-user` Edge Function.
 * The service-role key stays server-side; the call is authenticated with the
 * current admin's session token.
 */
export async function createUser(input: CreateUserInput): Promise<{ id: string; email: string }> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session) throw new Error('Not authenticated')

  const res = await fetch(`${supabaseUrl}/functions/v1/create-user`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
      apikey: anonKey,
    },
    body: JSON.stringify(input),
  })

  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`)
  return body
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
