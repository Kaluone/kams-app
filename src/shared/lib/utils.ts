import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow } from 'date-fns'
import type { SupabaseClient } from '@supabase/supabase-js'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date | null | undefined, pattern = 'dd MMM yyyy'): string {
  if (!date) return '-'
  try {
    return format(new Date(date), pattern)
  } catch {
    return '-'
  }
}

export function formatDateTime(date: string | Date | null | undefined): string {
  return formatDate(date, 'dd MMM yyyy, HH:mm')
}

export function formatRelative(date: string | Date | null | undefined): string {
  if (!date) return '-'
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true })
  } catch {
    return '-'
  }
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '-'
  return new Intl.NumberFormat('sw-TZ', {
    style: 'currency',
    currency: 'TZS',
    maximumFractionDigits: 0,
  }).format(amount)
}

/** Format: REF/[YEAR]/[4-digit-sequence], e.g. REF/2026/0001 */
export async function generateRefNo(supabase: SupabaseClient): Promise<string> {
  const year = new Date().getFullYear()
  const { count } = await supabase
    .from('correspondence')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', `${year}-01-01`)
  const sequence = String((count || 0) + 1).padStart(4, '0')
  return `REF/${year}/${sequence}`
}

const SERIAL_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no ambiguous 0/O/1/I

/**
 * Generates a unique, human-readable asset serial, e.g. KAMS-CMP-2026-7QK4M.
 * The random suffix makes collisions negligible for office-scale inventories.
 */
export function generateSerial(categoryPrefix = 'AST'): string {
  const year = new Date().getFullYear()
  let suffix = ''
  const bytes = new Uint8Array(5)
  crypto.getRandomValues(bytes)
  for (const b of bytes) {
    suffix += SERIAL_ALPHABET[b % SERIAL_ALPHABET.length]
  }
  return `KAMS-${categoryPrefix}-${year}-${suffix}`
}

/** Short category codes used when generating asset serials. */
export const ASSET_CATEGORY_PREFIX: Record<string, string> = {
  computer: 'CMP',
  printer: 'PRN',
  furniture: 'FUR',
  ac: 'AC',
  phone: 'PHN',
  other: 'AST',
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return '?'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function truncate(text: string | null | undefined, length = 60): string {
  if (!text) return ''
  return text.length > length ? `${text.slice(0, length)}...` : text
}
