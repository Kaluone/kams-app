import { useQuery } from '@tanstack/react-query'
import { getLowStockItems } from '@/features/stationery/services/stationeryService'

export function useLowStock() {
  return useQuery({
    queryKey: ['stationery', 'low-stock'],
    queryFn: getLowStockItems,
  })
}
