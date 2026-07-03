export const APP_NAME = import.meta.env.VITE_APP_NAME ?? 'KAMS'
export const APP_ENV = import.meta.env.VITE_APP_ENV ?? 'development'

export const ROLES = {
  ADMIN: 'admin',
  OFFICER: 'officer',
  VIEWER: 'viewer',
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Msimamizi',
  officer: 'Afisa',
  viewer: 'Mtazamaji',
}

export const PAGE_SIZE = 20

export const CACHE_TTL = {
  dashboardStats: 30,
  profiles: 300,
  stationeryItems: 60,
  assetList: 120,
  documentList: 60,
} as const

export const STORAGE_BUCKETS = {
  correspondence: 'correspondence-docs',
  assets: 'asset-images',
  documents: 'documents',
} as const

export const CORRESPONDENCE_STATUS_LABELS: Record<string, string> = {
  pending: 'Inasubiri',
  in_progress: 'Inaendelea',
  completed: 'Imekamilika',
  archived: 'Imehifadhiwa',
}

// Enum value arrays — used to build translated dropdowns (labels via i18n `enums.*`).
export const CORRESPONDENCE_STATUSES = ['pending', 'in_progress', 'completed', 'archived'] as const
export const MEETING_STATUSES = ['scheduled', 'in_progress', 'completed', 'cancelled'] as const
export const ACTION_ITEM_STATUSES = ['pending', 'in_progress', 'completed'] as const
export const ASSET_CONDITIONS = ['working', 'needs_repair', 'broken', 'disposed'] as const
export const ASSET_CATEGORIES = ['computer', 'printer', 'furniture', 'ac', 'phone', 'other'] as const
export const STATIONERY_CATEGORIES = ['paper', 'pens', 'toner', 'files', 'notebooks', 'other'] as const
export const REQUEST_TYPES = ['stationery', 'maintenance', 'meeting_room', 'vehicle', 'other'] as const
export const REQUEST_STATUSES = ['pending', 'approved', 'rejected', 'closed'] as const
export const REQUEST_PRIORITIES = ['low', 'normal', 'urgent'] as const
export const DOCUMENT_CATEGORIES = [
  'contract',
  'memo',
  'circular',
  'government_letter',
  'project',
  'admin',
  'other',
] as const

export const MEETING_STATUS_LABELS: Record<string, string> = {
  scheduled: 'Imepangwa',
  in_progress: 'Inaendelea',
  completed: 'Imekamilika',
  cancelled: 'Imesitishwa',
}

export const ACTION_ITEM_STATUS_LABELS: Record<string, string> = {
  pending: 'Inasubiri',
  in_progress: 'Inaendelea',
  completed: 'Imekamilika',
}

export const ASSET_CONDITION_LABELS: Record<string, string> = {
  working: 'Inafanya kazi',
  needs_repair: 'Inahitaji ukarabati',
  broken: 'Haifanyi kazi',
  disposed: 'Imetupwa',
}

export const ASSET_CATEGORY_LABELS: Record<string, string> = {
  computer: 'Kompyuta',
  printer: 'Printa',
  furniture: 'Samani',
  ac: 'Kiyoyozi',
  phone: 'Simu',
  other: 'Nyingine',
}

export const STATIONERY_CATEGORY_LABELS: Record<string, string> = {
  paper: 'Karatasi',
  pens: 'Kalamu',
  toner: 'Wino/Toner',
  files: 'Faili',
  notebooks: 'Daftari',
  other: 'Nyingine',
}

export const REQUEST_TYPE_LABELS: Record<string, string> = {
  stationery: 'Stationery',
  maintenance: 'Matengenezo',
  meeting_room: 'Chumba cha Mikutano',
  vehicle: 'Gari',
  other: 'Nyingine',
}

export const REQUEST_STATUS_LABELS: Record<string, string> = {
  pending: 'Inasubiri',
  approved: 'Imekubaliwa',
  rejected: 'Imekataliwa',
  closed: 'Imefungwa',
}

export const REQUEST_PRIORITY_LABELS: Record<string, string> = {
  low: 'Chini',
  normal: 'Kawaida',
  urgent: 'Haraka',
}

export const DOCUMENT_CATEGORY_LABELS: Record<string, string> = {
  contract: 'Mikataba',
  memo: 'Barua za Ndani',
  circular: 'Maagizo',
  government_letter: 'Barua za Serikali',
  project: 'Miradi',
  admin: 'Kiutawala',
  other: 'Nyingine',
}
