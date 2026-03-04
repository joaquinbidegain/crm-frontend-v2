import { useDashboardStats } from "@/features/dashboard/hooks/useDashboardStats"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Building2, Users, Target, DollarSign } from "lucide-react"

export function Dashboard() {
  const { data, isLoading, error, refetch } = useDashboardStats()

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
        message="No se pudieron cargar las estadísticas."
        onRetry={() => refetch()}
      />
    )
  }

  const stats = [
    {
      label: "Empresas",
      value: data?.totalCompanies ?? 0,
      icon: Building2,
    },
    {
      label: "Contactos",
      value: data?.totalContacts ?? 0,
      icon: Users,
    },
    {
      label: "Oportunidades abiertas",
      value: data?.openOpportunities ?? 0,
      icon: Target,
    },
    {
      label: "Ganado",
      value: data?.wonAmount != null ? `$${data.wonAmount.toLocaleString()}` : "$0",
      icon: DollarSign,
    },
  ]

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-lg border border-border bg-card p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <Icon className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="mt-2 text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
