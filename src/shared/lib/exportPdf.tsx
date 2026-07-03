import { pdf, Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer'
import type { ExportColumn } from '@/shared/lib/exportExcel'

const styles = StyleSheet.create({
  page: { padding: 28, fontSize: 9, fontFamily: 'Helvetica' },
  title: { fontSize: 16, marginBottom: 4, fontFamily: 'Helvetica-Bold' },
  meta: { fontSize: 8, color: '#666', marginBottom: 12 },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#e5e7eb', paddingVertical: 4 },
  headerRow: { flexDirection: 'row', borderBottomWidth: 1.5, borderBottomColor: '#185FA5', paddingVertical: 5, backgroundColor: '#f1f5f9' },
  cell: { paddingHorizontal: 4 },
  headerCell: { paddingHorizontal: 4, fontFamily: 'Helvetica-Bold', color: '#185FA5' },
})

interface TablePdfProps<T> {
  title: string
  generatedLabel: string
  columns: ExportColumn<T>[]
  rows: T[]
}

function TablePdf<T>({ title, generatedLabel, columns, rows }: TablePdfProps<T>) {
  const colWidth = `${100 / columns.length}%`
  return (
    <Document>
      <Page size="A4" orientation={columns.length > 5 ? 'landscape' : 'portrait'} style={styles.page}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.meta}>{generatedLabel}</Text>

        <View style={styles.headerRow}>
          {columns.map((col, i) => (
            <Text key={i} style={[styles.headerCell, { width: colWidth }]}>
              {col.header}
            </Text>
          ))}
        </View>

        {rows.map((row, ri) => (
          <View key={ri} style={styles.row} wrap={false}>
            {columns.map((col, ci) => (
              <Text key={ci} style={[styles.cell, { width: colWidth }]}>
                {String(col.accessor(row) ?? '')}
              </Text>
            ))}
          </View>
        ))}
      </Page>
    </Document>
  )
}

/** Generates a table PDF and triggers a download. */
export async function exportToPdf<T>(
  filename: string,
  title: string,
  generatedLabel: string,
  columns: ExportColumn<T>[],
  rows: T[]
): Promise<void> {
  const blob = await pdf(
    <TablePdf title={title} generatedLabel={generatedLabel} columns={columns} rows={rows} />
  ).toBlob()

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.pdf`
  link.click()
  URL.revokeObjectURL(url)
}
