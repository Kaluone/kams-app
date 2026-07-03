import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/shared/lib/supabase'

export function useRecentCorrespondence(limit = 5) {
  return useQuery({
    queryKey: ['dashboard-recent-correspondence', limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('correspondence')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit)
      if (error) throw error
      return data
    },
  })
}

export function useUpcomingMeetings(limit = 5) {
  return useQuery({
    queryKey: ['dashboard-upcoming-meetings', limit],
    queryFn: async () => {
      const today = new Date().toISOString().slice(0, 10)
      const { data, error } = await supabase
        .from('meetings')
        .select('*')
        .gte('date', today)
        .in('status', ['scheduled', 'in_progress'])
        .order('date', { ascending: true })
        .order('start_time', { ascending: true })
        .limit(limit)
      if (error) throw error
      return data
    },
  })
}

export function useTodayVisitors(limit = 8) {
  return useQuery({
    queryKey: ['dashboard-today-visitors', limit],
    queryFn: async () => {
      const startOfToday = new Date()
      startOfToday.setHours(0, 0, 0, 0)
      const { data, error } = await supabase
        .from('visitors')
        .select('*')
        .gte('check_in_at', startOfToday.toISOString())
        .order('check_in_at', { ascending: false })
        .limit(limit)
      if (error) throw error
      return data
    },
  })
}
