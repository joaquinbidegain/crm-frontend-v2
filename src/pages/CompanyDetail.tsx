import { useParams, Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { companiesApi } from "@/features/companies/api/companiesApi"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { ArrowLeft } from "lucide-react"

export function CompanyDetail() {
  const { id } = useParams<{ id: string }>()
  const companyId = id ? Number(id) : NaN

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["company", companyId],
    queryFn: () => companiesApi.getById(companyId),
    enabled: Number.isFinite(companyId),
  })

  if (!Number.isFinite(companyId)) {
    return (
      <div>
        <p className="text-destructive">ID de empresa no válido.</p>
        <Link to="/companies" className="text-primary hover:underline">
          Volver a empresas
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
        message="No se pudo cargar la empresa."
        onRetry={() => refetch()}
      />
    )
  }

  return (
    <div>
      <Link
        to="/companies"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Empresas
      </Link>
      <h1 className="mb-6 text-2xl font-semibold">{data.name}</h1>
      <div className="rounded-lg border border-border bg-card p-6">
        <dl className="grid gap-3 sm:grid-cols-2">
          {data.taxId && (
            <>
              <dt className="text-sm text-muted-foreground">CIF/NIF</dt>
              <dd className="text-sm">{data.taxId}</dd>
            </>
          )}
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
          {data.address && (
            <>
              <dt className="text-sm text-muted-foreground">Dirección</dt>
              <dd className="text-sm">{data.address}</dd>
            </>
          )}
          {data.website && (
            <>
              <dt className="text-sm text-muted-foreground">Web</dt>
              <dd className="text-sm">
                <a
                  href={data.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {data.website}
                </a>
              </dd>
            </>
          )}
        </dl>
      </div>
    </div>
  )
}
