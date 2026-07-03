import * as XLSX from 'xlsx'

/** Parses the first sheet of an .xlsx/.csv file into an array of row objects keyed by header. */
export async function parseSpreadsheet(file: File): Promise<Record<string, unknown>[]> {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'array' })
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
  if (!firstSheet) return []
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, { defval: '' })
}

/** Builds and downloads an .xlsx template with a single header row. */
export function downloadTemplate(filename: string, headers: string[]): void {
  const worksheet = XLSX.utils.aoa_to_sheet([headers])
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Template')
  XLSX.writeFile(workbook, `${filename}.xlsx`)
}

/** Reads a value from a row trying several possible header aliases (case-insensitive). */
export function pick(row: Record<string, unknown>, ...aliases: string[]): string {
  const lowered = Object.fromEntries(
    Object.entries(row).map(([k, v]) => [k.trim().toLowerCase(), v])
  )
  for (const alias of aliases) {
    const val = lowered[alias.trim().toLowerCase()]
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return String(val).trim()
    }
  }
  return ''
}
