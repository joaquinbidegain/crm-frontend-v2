import { useMutation } from "@tanstack/react-query"
import { excelApi, type ExcelEntity } from "../api/excelApi"

export function useDownloadTemplate() {
  return useMutation({
    mutationFn: (entity: ExcelEntity) => excelApi.downloadTemplate(entity),
  })
}

export function useExportVehicles() {
  return useMutation({ mutationFn: excelApi.exportVehicles })
}

export function useExportContacts() {
  return useMutation({ mutationFn: excelApi.exportContacts })
}

export function useExportSales() {
  return useMutation({ mutationFn: excelApi.exportSales })
}

export function useImportVehicles() {
  return useMutation({ mutationFn: (file: File) => excelApi.importVehicles(file) })
}

export function useImportContacts() {
  return useMutation({ mutationFn: (file: File) => excelApi.importContacts(file) })
}

export function useImportSales() {
  return useMutation({ mutationFn: (file: File) => excelApi.importSales(file) })
}
