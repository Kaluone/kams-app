import { useQuery } from '@tanstack/react-query'
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns'
import { getReport } from '@/features/reports/services/reportService'

export type ReportPeriod = 'week' | 'month'

export function getPeriodRange(period: ReportPeriod, reference = new Date()) {
  if (period === 'week') {
    return {
      start: startOfWeek(reference, { weekStartsOn: 1 }),
      end: endOfWeek(reference, { weekStartsOn: 1 }),
    }
  }
  return { start: startOfMonth(reference), end: endOfMonth(reference) }
}

export function useReport(period: ReportPeriod) {
  const { start, end } = getPeriodRange(period)
  return useQuery({
    queryKey: ['report', period, start.toISOString().slice(0, 10)],
    queryFn: () => getReport(start.toISOString(), end.toISOString()),
    staleTime: 60_000,
  })
}
