export function exportToCsv(filename: string, rows: Record<string, unknown>[]): void {
  if (!rows.length) return
  const keys = Object.keys(rows[0])
  const header = keys.join(",")
  const body = rows.map(row =>
    keys.map(k => {
      const val = row[k]
      if (val == null) return ""
      const str = String(val)
      return str.includes(",") || str.includes('"') || str.includes("\n")
        ? `"${str.replace(/"/g, '""')}"`
        : str
    }).join(",")
  )
  const csv = [header, ...body].join("\n")
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
