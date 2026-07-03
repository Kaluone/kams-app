import type { Tables } from '@/shared/types/database.types'

export type Profile = Tables<'profiles'>
export type Correspondence = Tables<'correspondence'>
export type Visitor = Tables<'visitors'>
export type Meeting = Tables<'meetings'>
export type MeetingParticipant = Tables<'meeting_participants'>
export type MeetingActionItem = Tables<'meeting_action_items'>
export type Asset = Tables<'assets'>
export type AssetMaintenance = Tables<'asset_maintenance'>
export type StationeryItem = Tables<'stationery_items'>
export type StationeryMovement = Tables<'stationery_movements'>
export type OfficeRequest = Tables<'requests'>
export type OfficeDocument = Tables<'documents'>
export type DocumentAccessLog = Tables<'document_access_log'>
export type AuditLog = Tables<'audit_logs'>

export interface PaginationParams {
  page: number
  pageSize: number
}

export interface PaginatedResult<T> {
  data: T[]
  count: number
}

export interface SortParams {
  column: string
  ascending: boolean
}

export interface DashboardStats {
  correspondenceThisWeek: number
  visitorsToday: number
  upcomingMeetings: number
  pendingRequests: number
  lowStockItems: number
  newDocumentsThisWeek: number
  incompleteActionItems: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}
