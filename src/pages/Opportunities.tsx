import { Link } from "react-router-dom"
import { useOpportunities } from "@/features/opportunities/hooks/useOpportunities"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { format } from "date-fns"
import { es } from "date-fns/locale"

export function Opportunities() {
  const { data, isLoading, error, refetch } = useOpportunities({
    page: 0,
    size: 20,
  })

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
        message="No se pudieron cargar las oportunidades."
        onRetry={() => refetch()}
      />
    )
  }

  const opportunities = data?.content ?? []

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Oportunidades</h1>
      </div>
      <div className="rounded-lg border border-border bg-card">
        {opportunities.length === 0 ? (
          <p className="p-8 text-center text-muted-foreground">
            No hay oportunidades. Conecta el backend y crea datos.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {opportunities.map((o) => (
              <li key={o.id}>
                <Link
                  to={`/opportunities/${o.id}`}
                  className="block px-4 py-3 hover:bg-accent"
                >
                  <span className="font-medium">{o.title}</span>
                  <span className="ml-2 text-sm text-muted-foreground">
                    {o.stage}
                    {o.amount != null && ` · $${o.amount.toLocaleString()}`}
                    {o.expectedCloseDate &&
                      ` · ${format(new Date(o.expectedCloseDate), "dd MMM yyyy", { locale: es })}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
