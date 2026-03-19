import { useState, useRef } from "react"
import { Upload } from "lucide-react"
import { Modal } from "./Modal"

interface ImportResult {
  imported: number
  errors: string[]
}

interface CsvImportModalProps {
  open: boolean
  onClose: () => void
  onImport: (file: File) => Promise<ImportResult>
  isLoading?: boolean
  entityName: string
  templateHeaders: string
}

export function CsvImportModal({
  open,
  onClose,
  onImport,
  entityName,
  templateHeaders,
}: CsvImportModalProps) {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    setFile(f)
    setResult(null)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f && f.name.endsWith(".csv")) handleFile(f)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return
    setLoading(true)
    try {
      const res = await onImport(file)
      setResult(res)
    } catch (err: any) {
      setResult({ imported: 0, errors: [err?.response?.data?.message ?? "Error al importar"] })
    } finally {
      setLoading(false)
    }
  }

  const downloadTemplate = () => {
    const blob = new Blob([templateHeaders + "\n"], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `plantilla-${entityName.toLowerCase()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleClose = () => {
    setFile(null)
    setResult(null)
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title={`Importar ${entityName} CSV`}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Sube un archivo CSV con los datos a importar.
          </p>
          <button
            type="button"
            onClick={downloadTemplate}
            className="text-xs text-primary hover:underline"
          >
            Descargar plantilla
          </button>
        </div>

        {!result ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 cursor-pointer transition-colors ${
                dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
              }`}
            >
              <Upload className="h-8 w-8 text-muted-foreground" />
              {file ? (
                <p className="text-sm font-medium">{file.name}</p>
              ) : (
                <>
                  <p className="text-sm font-medium">Arrastra un archivo o haz clic</p>
                  <p className="text-xs text-muted-foreground">Solo archivos .csv</p>
                </>
              )}
              <input
                ref={inputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </div>

            <button
              type="submit"
              disabled={!file || loading}
              className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? "Importando…" : "Importar"}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className={`rounded-md p-4 ${result.imported > 0 ? "bg-green-50" : "bg-destructive/10"}`}>
              <p className="text-sm font-medium">
                {result.imported > 0
                  ? `${result.imported} registro(s) importados correctamente`
                  : "No se importaron registros"}
              </p>
            </div>
            {result.errors.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-medium text-destructive">Errores:</p>
                <ul className="max-h-40 overflow-y-auto space-y-1">
                  {result.errors.map((e, i) => (
                    <li key={i} className="text-xs text-destructive">
                      {e}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-md border border-border px-4 py-2 text-sm hover:bg-accent"
            >
              Cerrar
            </button>
          </div>
        )}
      </div>
    </Modal>
  )
}
