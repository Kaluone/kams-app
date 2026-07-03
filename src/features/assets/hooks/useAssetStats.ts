import { useQuery } from '@tanstack/react-query'
import { getAssetConditionCounts } from '@/features/assets/services/assetService'

export function useAssetStats() {
  return useQuery({
    queryKey: ['assets', 'condition-counts'],
    queryFn: getAssetConditionCounts,
  })
}
