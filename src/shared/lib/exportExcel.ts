import * as XLSX from 'xlsx'

export interface ExportColumn<T> {
  header: string
  accessor: (row: T) => string | number
}

/** Builds an .xlsx from typed rows + column definitions and triggers a download. */
export function exportToExcel<T>(filename: string, columns: ExportColumn<T>[], rows: T[]): void {
  const data = rows.map((row) => {
    const record: Record<string, string | number> = {}
    for (const col of columns) {
      record[col.header] = col.accessor(row)
    }
    return record
  })

  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'KAMS')

  // Auto-size columns roughly based on header/content length
  worksheet['!cols'] = columns.map((col) => {
    const maxLen = Math.max(
      col.header.length,
      ...data.map((r) => String(r[col.header] ?? '').length)
    )
    return { wch: Math.min(Math.max(maxLen + 2, 10), 50) }
  })

  XLSX.writeFile(workbook, `${filename}.xlsx`)
}
