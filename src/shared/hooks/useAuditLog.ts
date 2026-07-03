import { useCallback } from 'react'
import { supabase } from '@/shared/lib/supabase'
import { useAuth } from '@/features/auth/hooks/useAuth'

interface LogAuditEventParams {
  eventType: string
  tableName?: string
  recordId?: string
  description?: string
  oldData?: unknown
  newData?: unknown
}

/** Writes a row to audit_logs. Never throws — audit logging must not block the primary action. */
export function useAuditLog() {
  const { user } = useAuth()

  const logEvent = useCallback(
    async ({ eventType, tableName, recordId, description, oldData, newData }: LogAuditEventParams) => {
      try {
        await supabase.from('audit_logs').insert({
          event_type: eventType,
          table_name: tableName ?? null,
          record_id: recordId ?? null,
          user_id: user?.id ?? null,
          description: description ?? null,
          old_data: (oldData as never) ?? null,
          new_data: (newData as never) ?? null,
        })
      } catch (err) {
        console.error('[audit-log] Kushindwa kuandika rekodi ya ukaguzi', err)
      }
    },
    [user?.id]
  )

  return { logEvent }
}
