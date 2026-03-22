import { useState } from "react"
import { Link } from "react-router-dom"
import { Plus, Search, Download, Upload } from "lucide-react"
import { useContacts, useCreateContact } from "@/features/contacts/hooks/useContacts"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Modal } from "@/components/ui/Modal"
import { ContactForm } from "@/features/contacts/components/ContactForm"
import { ExcelImportModal } from "@/features/excel/components/ExcelImportModal"
import { useExportContacts, useImportContacts } from "@/features/excel/hooks/useExcel"
import { useDebounce } from "@/hooks/useDebounce"
import type { ContactRequest } from "@/types/contact"

export function Contacts() {
  const [search, setSearch] = useState("")
  const [showCreate, setShowCreate] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const debouncedSearch = useDebounce(search, 400)

  const exportContacts = useExportContacts()
  const importContacts = useImportContacts()

  const { data, isLoading, error, refetch } = useContacts({
    search: debouncedSearch || undefined,
    page: 0,
    size: 50,
  })
  const createContact = useCreateContact()

  const contacts = data?.content ?? []

  const handleCreate = (formData: ContactRequest) => {
    createContact.mutate(formData, {
      onSuccess: () => setShowCreate(false),
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return <ErrorMessage message="No se pudieron cargar los contactos." onRetry={() => refetch()} />
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Contactos</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportContacts.mutate()}
            disabled={exportContacts.isPending}
            className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {exportContacts.isPending ? "Exportando…" : "Exportar Excel"}
          </button>
          <button
            type="button"
            onClick={() => setShowImport(true)}
            className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent"
          >
            <Upload className="h-4 w-4" />
            Importar Excel
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Nuevo contacto
          </button>
        </div>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar contactos…"
          className="w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="rounded-lg border border-border bg-card">
        {contacts.length === 0 ? (
          <p className="p-8 text-center text-muted-foreground">
            {search ? "No se encontraron contactos." : "No hay contactos. Crea el primero."}
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {contacts.map((c) => (
              <li key={c.id}>
                <Link to={`/contacts/${c.id}`} className="block px-4 py-3 hover:bg-accent">
                  <span className="font-medium">{c.fullName}</span>
                  {c.email && (
                    <span className="ml-2 text-sm text-muted-foreground">{c.email}</span>
                  )}
                  {c.companyName && (
                    <span className="ml-2 text-sm text-muted-foreground">· {c.companyName}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nuevo contacto">
        <ContactForm onSubmit={handleCreate} isLoading={createContact.isPending} />
      </Modal>

      <ExcelImportModal
        open={showImport}
        onClose={() => setShowImport(false)}
        entity="contacts"
        importMutation={importContacts}
      />
    </div>
  )
}
