import { supabase } from '@/shared/lib/supabase'

export interface ReportData {
  correspondence: {
    total: number
    incoming: number
    outgoing: number
    byStatus: Record<string, number>
  }
  visitors: { total: number }
  meetings: {
    total: number
    actionsTotal: number
    actionsCompleted: number
    actionsPending: number
  }
  assets: {
    conditionBreakdown: Record<string, number>
    broken: number
    needsRepair: number
    maintenanceEvents: number
    maintenanceCost: number
  }
  stationery: {
    used: number
    added: number
    remaining: number
    lowStockCount: number
    topUsed: { name: string; qty: number }[]
  }
  requests: {
    total: number
    byStatus: Record<string, number>
  }
  documents: { uploaded: number }
}

function tally(rows: { [k: string]: unknown }[], key: string): Record<string, number> {
  const out: Record<string, number> = {}
  for (const row of rows) {
    const v = String(row[key])
    out[v] = (out[v] ?? 0) + 1
  }
  return out
}

/**
 * Aggregates activity across every KAMS module for the given date range.
 * `start`/`end` are ISO timestamps (inclusive range on the relevant date column).
 */
export async function getReport(start: string, end: string): Promise<ReportData> {
  const [
    correspondence,
    visitors,
    meetings,
    actionItems,
    assetsAll,
    maintenance,
    movements,
    stationeryItems,
    requests,
    documents,
  ] = await Promise.all([
    supabase.from('correspondence').select('type,status').gte('created_at', start).lte('created_at', end),
    supabase.from('visitors').select('id').gte('check_in_at', start).lte('check_in_at', end),
    supabase.from('meetings').select('id').gte('date', start.slice(0, 10)).lte('date', end.slice(0, 10)),
    supabase.from('meeting_action_items').select('status').gte('created_at', start).lte('created_at', end),
    supabase.from('assets').select('condition'),
    supabase.from('asset_maintenance').select('cost').gte('maintenance_date', start.slice(0, 10)).lte('maintenance_date', end.slice(0, 10)),
    supabase
      .from('stationery_movements')
      .select('type,quantity,stationery_items(name)')
      .gte('created_at', start)
      .lte('created_at', end),
    supabase.from('stationery_items').select('current_stock,min_threshold'),
    supabase.from('requests').select('status').gte('created_at', start).lte('created_at', end),
    supabase.from('documents').select('id').gte('created_at', start).lte('created_at', end),
  ])

  const corrRows = correspondence.data ?? []
  const actionRows = (actionItems.data ?? []) as { status: string }[]
  const assetRows = (assetsAll.data ?? []) as { condition: string }[]
  const maintRows = (maintenance.data ?? []) as { cost: number | null }[]
  const moveRows = (movements.data ?? []) as {
    type: string
    quantity: number
    stationery_items: { name: string } | null
  }[]
  const stockRows = (stationeryItems.data ?? []) as { current_stock: number; min_threshold: number }[]
  const requestRows = (requests.data ?? []) as { status: string }[]

  // Stationery usage aggregation
  let used = 0
  let added = 0
  const usageByItem: Record<string, number> = {}
  for (const m of moveRows) {
    if (m.type === 'out') {
      used += m.quantity
      const name = m.stationery_items?.name ?? '—'
      usageByItem[name] = (usageByItem[name] ?? 0) + m.quantity
    } else {
      added += m.quantity
    }
  }
  const topUsed = Object.entries(usageByItem)
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5)

  const conditionBreakdown = tally(assetRows, 'condition')

  return {
    correspondence: {
      total: corrRows.length,
      incoming: corrRows.filter((r) => r.type === 'incoming').length,
      outgoing: corrRows.filter((r) => r.type === 'outgoing').length,
      byStatus: tally(corrRows, 'status'),
    },
    visitors: { total: visitors.data?.length ?? 0 },
    meetings: {
      total: meetings.data?.length ?? 0,
      actionsTotal: actionRows.length,
      actionsCompleted: actionRows.filter((a) => a.status === 'completed').length,
      actionsPending: actionRows.filter((a) => a.status !== 'completed').length,
    },
    assets: {
      conditionBreakdown,
      broken: conditionBreakdown['broken'] ?? 0,
      needsRepair: conditionBreakdown['needs_repair'] ?? 0,
      maintenanceEvents: maintRows.length,
      maintenanceCost: maintRows.reduce((sum, m) => sum + (m.cost ?? 0), 0),
    },
    stationery: {
      used,
      added,
      remaining: stockRows.reduce((sum, s) => sum + s.current_stock, 0),
      lowStockCount: stockRows.filter((s) => s.current_stock <= s.min_threshold).length,
      topUsed,
    },
    requests: {
      total: requestRows.length,
      byStatus: tally(requestRows, 'status'),
    },
    documents: { uploaded: documents.data?.length ?? 0 },
  }
}
