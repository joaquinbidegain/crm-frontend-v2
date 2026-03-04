import { Link } from "react-router-dom"
import { useContacts } from "@/features/contacts/hooks/useContacts"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"

export function Contacts() {
  const { data, isLoading, error, refetch } = useContacts({ page: 0, size: 20 })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <ErrorMessage
        message="No se pudieron cargar los contactos."
        onRetry={() => refetch()}
      />
    )
  }

  const contacts = data?.content ?? []

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Contactos</h1>
      </div>
      <div className="rounded-lg border border-border bg-card">
        {contacts.length === 0 ? (
          <p className="p-8 text-center text-muted-foreground">
            No hay contactos. Conecta el backend y crea datos.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {contacts.map((c) => (
              <li key={c.id}>
                <Link
                  to={`/contacts/${c.id}`}
                  className="block px-4 py-3 hover:bg-accent"
                >
                  <span className="font-medium">
                    {c.firstName} {c.lastName}
                  </span>
                  {c.email && (
                    <span className="ml-2 text-sm text-muted-foreground">
                      {c.email}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
