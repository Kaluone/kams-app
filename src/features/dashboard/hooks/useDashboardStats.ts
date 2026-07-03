import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/shared/lib/supabase'
import { getOrSetCache, cacheKeys } from '@/shared/lib/cache'
import { CACHE_TTL } from '@/config/constants'
import type { DashboardStats } from '@/shared/types/app.types'

async function fetchDashboardStats(): Promise<DashboardStats> {
  const now = new Date()
  const startOfWeek = new Date(now)
  startOfWeek.setDate(now.getDate() - now.getDay())
  startOfWeek.setHours(0, 0, 0, 0)
  const startOfToday = new Date(now)
  startOfToday.setHours(0, 0, 0, 0)

  const [
    correspondenceThisWeek,
    visitorsToday,
    upcomingMeetings,
    pendingRequests,
    stationeryItems,
    newDocumentsThisWeek,
    incompleteActionItems,
  ] = await Promise.all([
    supabase
      .from('correspondence')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', startOfWeek.toISOString()),
    supabase
      .from('visitors')
      .select('*', { count: 'exact', head: true })
      .gte('check_in_at', startOfToday.toISOString()),
    supabase
      .from('meetings')
      .select('*', { count: 'exact', head: true })
      .gte('date', startOfToday.toISOString().slice(0, 10))
      .in('status', ['scheduled', 'in_progress']),
    supabase.from('requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('stationery_items').select('current_stock, min_threshold'),
    supabase
      .from('documents')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', startOfWeek.toISOString()),
    supabase
      .from('meeting_action_items')
      .select('*', { count: 'exact', head: true })
      .neq('status', 'completed'),
  ])

  const lowStockItems = (stationeryItems.data ?? []).filter(
    (item) => item.current_stock <= item.min_threshold
  ).length

  return {
    correspondenceThisWeek: correspondenceThisWeek.count ?? 0,
    visitorsToday: visitorsToday.count ?? 0,
    upcomingMeetings: upcomingMeetings.count ?? 0,
    pendingRequests: pendingRequests.count ?? 0,
    lowStockItems,
    newDocumentsThisWeek: newDocumentsThisWeek.count ?? 0,
    incompleteActionItems: incompleteActionItems.count ?? 0,
  }
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => getOrSetCache(cacheKeys.dashboardStats, CACHE_TTL.dashboardStats, fetchDashboardStats),
    refetchInterval: 60_000,
  })
}
