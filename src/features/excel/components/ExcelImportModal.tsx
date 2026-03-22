import { useRef, useState } from "react"
import { FileSpreadsheet, Download, Upload, AlertTriangle, CheckCircle2 } from "lucide-react"
import { Modal } from "@/components/ui/Modal"
import type { ImportResult } from "../api/excelApi"
import type { ExcelEntity } from "../api/excelApi"
import { useDownloadTemplate } from "../hooks/useExcel"
import { UseMutationResult } from "@tanstack/react-query"

const ENTITY_LABELS: Record<ExcelEntity, string> = {
  vehicles: "Vehículos",
  contacts: "Contactos",
  sales: "Ventas históricas",
}

interface Props {
  open: boolean
  onClose: () => void
  entity: ExcelEntity
  importMutation: UseMutationResult<ImportResult, Error, File>
}

export function ExcelImportModal({ open, onClose, entity, importMutation }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const downloadTemplate = useDownloadTemplate()

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setResult(null)
    importMutation.mutate(file, {
      onSuccess: (res) => {
        setResult(res)
      },
      onSettled: () => {
        if (fileRef.current) fileRef.current.value = ""
      },
    })
  }

  const handleClose = () => {
    setResult(null)
    importMutation.reset()
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title={`Importar ${ENTITY_LABELS[entity]}`}>
      <div className="space-y-4">
        {/* Template download */}
        <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-3">
          <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <div className="flex-1 text-sm text-muted-foreground">
            Descargá la plantilla con las columnas requeridas. La fila de ejemplo puede
            eliminarse antes de importar.
          </div>
          <button
            onClick={() => downloadTemplate.mutate(entity)}
            disabled={downloadTemplate.isPending}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-accent disabled:opacity-60"
          >
            <Download className="h-3 w-3" />
            Plantilla
          </button>
        </div>

        {/* File picker */}
        {!result && (
          <div>
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx"
              className="hidden"
              onChange={handleFile}
            />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={importMutation.isPending}
              className="w-full rounded-lg border-2 border-dashed border-border py-8 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground disabled:opacity-60"
            >
              {importMutation.isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <Upload className="h-4 w-4 animate-pulse" />
                  Procesando...
                </span>
              ) : (
                <span className="flex flex-col items-center gap-1">
                  <Upload className="h-5 w-5" />
                  Seleccionar archivo .xlsx
                </span>
              )}
            </button>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="space-y-3">
            {/* Summary */}
            <div className={`flex items-center gap-2 rounded-lg p-3 text-sm ${
              result.imported > 0
                ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400"
                : "bg-muted/40 text-muted-foreground"
            }`}>
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                <span className="font-semibold">{result.imported}</span> importados
                {result.skipped > 0 && (
                  <>, <span className="font-semibold">{result.skipped}</span> con error</>
                )}
              </span>
            </div>

            {/* Errors */}
            {result.errors.length > 0 && (
              <div className="max-h-48 overflow-y-auto rounded-lg border border-destructive/30">
                <table className="w-full text-xs">
                  <thead className="bg-destructive/10 text-destructive">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Fila</th>
                      <th className="px-3 py-2 text-left font-medium">Columna</th>
                      <th className="px-3 py-2 text-left font-medium">Error</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {result.errors.map((e, i) => (
                      <tr key={i}>
                        <td className="px-3 py-1.5 text-muted-foreground">{e.row}</td>
                        <td className="px-3 py-1.5 font-mono text-muted-foreground">{e.column}</td>
                        <td className="px-3 py-1.5">{e.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Import another */}
            <button
              onClick={() => {
                setResult(null)
                importMutation.reset()
              }}
              className="w-full rounded-md border border-border py-1.5 text-sm hover:bg-accent"
            >
              Importar otro archivo
            </button>
          </div>
        )}

        {importMutation.isError && !result && (
          <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {importMutation.error?.message ?? "Error al procesar el archivo"}
          </div>
        )}
      </div>
    </Modal>
  )
}
