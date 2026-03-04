import { useParams, Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { contactsApi } from "@/features/contacts/api/contactsApi"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { ArrowLeft } from "lucide-react"

export function ContactDetail() {
  const { id } = useParams<{ id: string }>()
  const contactId = id ? Number(id) : NaN

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["contact", contactId],
    queryFn: () => contactsApi.getById(contactId),
    enabled: Number.isFinite(contactId),
  })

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
    return (
      <ErrorMessage
        message="No se pudo cargar el contacto."
        onRetry={() => refetch()}
      />
    )
  }

  const fullName = `${data.firstName} ${data.lastName}`.trim()

  return (
    <div>
      <Link
        to="/contacts"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Contactos
      </Link>
      <h1 className="mb-6 text-2xl font-semibold">{fullName}</h1>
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
                  <Link to={`/companies/${data.companyId}`} className="text-primary hover:underline">
                    {data.companyName}
                  </Link>
                ) : (
                  data.companyName
                )}
              </dd>
            </>
          )}
        </dl>
      </div>
    </div>
  )
}
