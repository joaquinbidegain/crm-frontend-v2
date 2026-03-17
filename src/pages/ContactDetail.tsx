import { useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import * as Tabs from "@radix-ui/react-tabs"
import { ArrowLeft, Edit, Trash2 } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  useContact,
  useUpdateContact,
  useDeleteContact,
  useContactTimeline,
} from "@/features/contacts/hooks/useContacts"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Modal } from "@/components/ui/Modal"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { ContactForm } from "@/features/contacts/components/ContactForm"
import { NoteSection } from "@/features/notes/components/NoteSection"
import type { ContactRequest } from "@/types/contact"

export function ContactDetail() {
  const { id } = useParams<{ id: string }>()
  const contactId = id ? Number(id) : NaN
  const navigate = useNavigate()

  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  const { data, isLoading, error, refetch } = useContact(contactId)
  const { data: timeline = [] } = useContactTimeline(contactId)

  const updateContact = useUpdateContact()
  const deleteContact = useDeleteContact()

  if (!Number.isFinite(contactId)) {
    return (
      <div>
        <p className="text-destructive">ID de contacto no válido.</p>
        <Link to="/contacts" className="text-primary hover:underline">
          Volver a contactos
        </Link>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !data) {
    return <ErrorMessage message="No se pudo cargar el contacto." onRetry={() => refetch()} />
  }

  const handleUpdate = (formData: ContactRequest) => {
    updateContact.mutate(
      { id: contactId, data: formData },
      { onSuccess: () => setShowEdit(false) }
    )
  }

  const handleDelete = () => {
    deleteContact.mutate(contactId, {
      onSuccess: () => navigate("/contacts"),
    })
  }

  return (
    <div>
      <Link
        to="/contacts"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Contactos
      </Link>

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{data.fullName}</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowEdit(true)}
            className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent"
          >
            <Edit className="h-3.5 w-3.5" />
            Editar
          </button>
          <button
            onClick={() => setShowDelete(true)}
            className="inline-flex items-center gap-1 rounded-md border border-destructive px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Eliminar
          </button>
        </div>
      </div>

      <Tabs.Root defaultValue="info">
        <Tabs.List className="mb-4 flex border-b border-border">
          {[
            { value: "info", label: "Información" },
            { value: "notes", label: "Notas" },
            { value: "timeline", label: "Timeline" },
          ].map((tab) => (
            <Tabs.Trigger
              key={tab.value}
              value={tab.value}
              className="px-4 py-2 text-sm text-muted-foreground data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-foreground"
            >
              {tab.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="info">
          <div className="rounded-lg border border-border bg-card p-6">
            <dl className="grid gap-3 sm:grid-cols-2">
              {data.email && (
                <>
                  <dt className="text-sm text-muted-foreground">Email</dt>
                  <dd className="text-sm">{data.email}</dd>
                </>
              )}
              {data.phone && (
                <>
                  <dt className="text-sm text-muted-foreground">Teléfono</dt>
                  <dd className="text-sm">{data.phone}</dd>
                </>
              )}
              {data.position && (
                <>
                  <dt className="text-sm text-muted-foreground">Cargo</dt>
                  <dd className="text-sm">{data.position}</dd>
                </>
              )}
              {data.companyName && (
                <>
                  <dt className="text-sm text-muted-foreground">Empresa</dt>
                  <dd className="text-sm">
                    {data.companyId ? (
                      <Link
                        to={`/companies/${data.companyId}`}
                        className="text-primary hover:underline"
                      >
                        {data.companyName}
                      </Link>
                    ) : (
                      data.companyName
                    )}
                  </dd>
                </>
              )}
              <dt className="text-sm text-muted-foreground">Creado</dt>
              <dd className="text-sm">
                {format(new Date(data.createdAt), "dd MMM yyyy", { locale: es })}
              </dd>
            </dl>
          </div>
        </Tabs.Content>

        <Tabs.Content value="notes">
          <NoteSection contactId={contactId} />
        </Tabs.Content>

        <Tabs.Content value="timeline">
          {timeline.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sin actividad registrada.</p>
          ) : (
            <ul className="space-y-2">
              {(timeline as any[]).map((item, i) => (
                <li key={i} className="rounded-lg border border-border bg-card p-4">
                  <p className="text-sm">
                    {item.description ?? item.type ?? JSON.stringify(item)}
                  </p>
                  {item.timestamp && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {format(new Date(item.timestamp), "dd MMM yyyy HH:mm", { locale: es })}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Tabs.Content>
      </Tabs.Root>

      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Editar contacto">
        <ContactForm
          defaultValues={{
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            phone: data.phone,
            position: data.position,
            companyId: data.companyId,
          }}
          onSubmit={handleUpdate}
          isLoading={updateContact.isPending}
        />
      </Modal>

      <ConfirmDialog
        open={showDelete}
        onOpenChange={(open) => !open && setShowDelete(false)}
        title="Eliminar contacto"
        description={`¿Seguro que deseas eliminar "${data.fullName}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  )
}
