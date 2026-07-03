import { useQuery } from '@tanstack/react-query'
import { listAuditLogs, type ListAuditLogsParams } from '@/features/settings/services/settingsService'

export function useAuditLogs(params: ListAuditLogsParams) {
  return useQuery({
    queryKey: ['audit-logs', params],
    queryFn: () => listAuditLogs(params),
  })
}
