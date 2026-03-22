import axios from "@/lib/axios"

export interface ImportError {
  row: number
  column: string
  message: string
}

export interface ImportResult {
  imported: number
  skipped: number
  errors: ImportError[]
  aborted: boolean
}

export type ExcelEntity = "vehicles" | "contacts" | "sales"

const MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"

async function downloadBlob(url: string, filename: string): Promise<void> {
  const response = await axios.get(url, { responseType: "blob" })
  const link = document.createElement("a")
  link.href = URL.createObjectURL(new Blob([response.data], { type: MIME }))
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

export const excelApi = {
  downloadTemplate: (entity: ExcelEntity): Promise<void> =>
    downloadBlob(`/excel/template/${entity}`, `plantilla-${entity}.xlsx`),

  exportVehicles: (): Promise<void> =>
    downloadBlob("/excel/export/vehicles", "vehiculos.xlsx"),

  exportContacts: (): Promise<void> =>
    downloadBlob("/excel/export/contacts", "contactos.xlsx"),

  exportSales: (): Promise<void> =>
    downloadBlob("/excel/export/sales", "ventas.xlsx"),

  importVehicles: (file: File): Promise<ImportResult> => {
    const form = new FormData()
    form.append("file", file)
    return axios.post("/excel/import/vehicles", form).then(r => r.data)
  },

  importContacts: (file: File): Promise<ImportResult> => {
    const form = new FormData()
    form.append("file", file)
    return axios.post("/excel/import/contacts", form).then(r => r.data)
  },

  importSales: (file: File): Promise<ImportResult> => {
    const form = new FormData()
    form.append("file", file)
    return axios.post("/excel/import/sales", form).then(r => r.data)
  },
}
