import { useState } from "react"
import { Link } from "react-router-dom"
import { Plus, Search, Download, Upload } from "lucide-react"
import { useCompanies, useCreateCompany } from "@/features/companies/hooks/useCompanies"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Modal } from "@/components/ui/Modal"
import { CsvImportModal } from "@/components/ui/CsvImportModal"
import { CompanyForm } from "@/features/companies/components/CompanyForm"
import { useDebounce } from "@/hooks/useDebounce"
import { companiesApi } from "@/features/companies/api/companiesApi"
import { exportToCsv } from "@/lib/exportCsv"
import type { CompanyRequest } from "@/types/company"

export function Companies() {
  const [search, setSearch] = useState("")
  const [showCreate, setShowCreate] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [exporting, setExporting] = useState(false)
  const debouncedSearch = useDebounce(search, 400)

  const { data, isLoading, error, refetch } = useCompanies({
    name: debouncedSearch || undefined,
    page: 0,
    size: 50,
  })
  const createCompany = useCreateCompany()

  const companies = data?.content ?? []

  const handleCreate = (formData: CompanyRequest) => {
    createCompany.mutate(formData, {
      onSuccess: () => setShowCreate(false),
    })
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const result = await companiesApi.getAll({ size: 1000, page: 0 })
      const rows = (result.content ?? []).map((c) => ({
        Nombre: c.name,
        Industria: c.industry ?? "",
        Tamaño: c.size ?? "",
        Teléfono: c.phone ?? "",
        Web: c.website ?? "",
      }))
      exportToCsv("empresas.csv", rows)
    } finally {
      setExporting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return <ErrorMessage message="No se pudieron cargar las empresas." onRetry={() => refetch()} />
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Empresas</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowImport(true)}
            className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent"
          >
            <Upload className="h-4 w-4" />
            Importar CSV
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {exporting ? "Exportando…" : "Exportar CSV"}
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Nueva empresa
          </button>
        </div>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar empresas…"
          className="w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="rounded-lg border border-border bg-card">
        {companies.length === 0 ? (
          <p className="p-8 text-center text-muted-foreground">
            {search ? "No se encontraron empresas." : "No hay empresas. Crea la primera."}
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {companies.map((c) => (
              <li key={c.id}>
                <Link to={`/companies/${c.id}`} className="block px-4 py-3 hover:bg-accent">
                  <span className="font-medium">{c.name}</span>
                  {c.industry && (
                    <span className="ml-2 text-sm text-muted-foreground">{c.industry}</span>
                  )}
                  {c.phone && (
                    <span className="ml-2 text-sm text-muted-foreground">{c.phone}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nueva empresa">
        <CompanyForm onSubmit={handleCreate} isLoading={createCompany.isPending} />
      </Modal>

      <CsvImportModal
        open={showImport}
        onClose={() => setShowImport(false)}
        onImport={(file) => companiesApi.importCsv(file)}
        entityName="Empresas"
        templateHeaders="name,industry,size,phone,website,address"
      />
    </div>
  )
}
