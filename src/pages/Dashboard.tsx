import { useState } from "react"
import { format, subDays, startOfYear } from "date-fns"
import {
  Building2,
  Users,
  Target,
  DollarSign,
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock,
  ListTodo,
} from "lucide-react"
import {
  useDashboardOverview,
  useSalesDashboard,
  useConversionRates,
  useTopPerformers,
  useTopCompanies,
  useForecast,
} from "@/features/dashboard/hooks/useDashboardStats"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { SalesAreaChart } from "@/features/dashboard/components/SalesAreaChart"
import { StageBarChart } from "@/features/dashboard/components/StageBarChart"
import type {
  DashboardOverviewDTO,
  TopPerformerDTO,
  TopCompanyDTO,
  ForecastMonthDTO,
  ForecastDTO,
  ConversionRatesDTO,
  SalesDashboardDTO,
} from "@/types/dashboard"

type Range = "30d" | "90d" | "year"

function getDateRange(range: Range): { startDate: string; endDate: string } {
  const today = new Date()
  const endDate = format(today, "yyyy-MM-dd")
  let startDate: string
  if (range === "30d") startDate = format(subDays(today, 30), "yyyy-MM-dd")
  else if (range === "90d") startDate = format(subDays(today, 90), "yyyy-MM-dd")
  else startDate = format(startOfYear(today), "yyyy-MM-dd")
  return { startDate, endDate }
}

const RANGE_LABELS: Record<Range, string> = {
  "30d": "30 días",
  "90d": "90 días",
  year: "Este año",
}

function Skeleton() {
  return <div className="h-48 animate-pulse rounded-lg bg-muted" />
}

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ElementType
  sub?: string
}

function StatCard({ label, value, icon: Icon, sub }: StatCardProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
    </div>
  )
}

function OverviewCards({ data }: { data: DashboardOverviewDTO }) {
  const cards: StatCardProps[] = [
    { label: "Contactos", value: data.totalContacts, icon: Users },
    { label: "Empresas", value: data.totalCompanies, icon: Building2 },
    { label: "Oportunidades totales", value: data.totalOpportunities, icon: Target },
    {
      label: "Ingresos totales",
      value: `$${(data.totalRevenue ?? 0).toLocaleString()}`,
      icon: DollarSign,
    },
    {
      label: "Ganado",
      value: `$${(data.wonAmount ?? 0).toLocaleString()}`,
      icon: TrendingUp,
    },
    { label: "Oportunidades abiertas", value: data.openOpportunities, icon: CheckCircle },
    { label: "Actividades esta semana", value: data.activitiesThisWeek, icon: Clock },
    { label: "Tareas pendientes", value: data.pendingTasks, icon: ListTodo },
    {
      label: "Tareas vencidas",
      value: data.overdueTasksCount,
      icon: XCircle,
    },
  ]
  return (
    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
      {cards.map((c) => (
        <StatCard key={c.label} {...c} />
      ))}
    </div>
  )
}

function ConversionCard({ data }: { data: ConversionRatesDTO }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold">Conversión</h3>
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Tasa global</span>
        <span className="text-lg font-bold">
          {(data.overallConversionRate ?? 0).toFixed(1)}%
        </span>
      </div>
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Días promedio al cierre</span>
        <span className="font-semibold">{data.averageDaysToClose ?? "—"}</span>
      </div>
      {data.stageConversions && data.stageConversions.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Por etapa
          </p>
          {data.stageConversions.map((s, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground truncate">
                {s.fromStage} → {s.toStage}
              </span>
              <span className="ml-2 font-medium">{((s.rate ?? 0) * 100).toFixed(1)}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function TopPerformersTable({ data }: { data: TopPerformerDTO[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th className="pb-2 font-medium">Nombre</th>
            <th className="pb-2 font-medium text-right">Ingresos</th>
            <th className="pb-2 font-medium text-right">Deals</th>
            <th className="pb-2 font-medium text-right">Conv.</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.map((p) => (
            <tr key={p.userId}>
              <td className="py-2 pr-3 font-medium">{p.userName}</td>
              <td className="py-2 text-right">${(p.revenue ?? 0).toLocaleString()}</td>
              <td className="py-2 text-right">{p.dealsWon}</td>
              <td className="py-2 text-right">{(p.conversionRate ?? 0).toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">Sin datos</p>
      )}
    </div>
  )
}

function TopCompaniesTable({ data }: { data: TopCompanyDTO[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th className="pb-2 font-medium">Empresa</th>
            <th className="pb-2 font-medium text-right">Ingresos</th>
            <th className="pb-2 font-medium text-right">Deals</th>
            <th className="pb-2 font-medium text-right">Abiertos</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.map((c) => (
            <tr key={c.companyId ?? c.companyName}>
              <td className="py-2 pr-3 font-medium">{c.companyName}</td>
              <td className="py-2 text-right">${(c.totalRevenue ?? 0).toLocaleString()}</td>
              <td className="py-2 text-right">{c.dealsCount}</td>
              <td className="py-2 text-right">{c.openDeals}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">Sin datos</p>
      )}
    </div>
  )
}

function ForecastTable({ data }: { data: ForecastMonthDTO[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th className="pb-2 font-medium">Mes</th>
            <th className="pb-2 font-medium text-right">Proyectado</th>
            <th className="pb-2 font-medium text-right">Ponderado</th>
            <th className="pb-2 font-medium text-right">Deals</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.map((m) => (
            <tr key={m.month}>
              <td className="py-2 pr-3 font-medium">{m.month}</td>
              <td className="py-2 text-right">${(m.forecastedRevenue ?? 0).toLocaleString()}</td>
              <td className="py-2 text-right">${(m.weightedRevenue ?? 0).toLocaleString()}</td>
              <td className="py-2 text-right">{m.opportunitiesCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">Sin datos</p>
      )}
    </div>
  )
}

export function Dashboard() {
  const [range, setRange] = useState<Range>("30d")
  const { startDate, endDate } = getDateRange(range)
  const dateParams = { startDate, endDate }

  const { user } = useAuth()
  const isManagerOrAdmin = user?.role === "ADMIN" || user?.role === "MANAGER"

  const overview = useDashboardOverview()
  const sales = useSalesDashboard(dateParams)
  const conversion = useConversionRates(dateParams, isManagerOrAdmin)
  const performers = useTopPerformers({ ...dateParams, limit: 5 }, isManagerOrAdmin)
  const topCompanies = useTopCompanies(5)
  const forecast = useForecast(6, isManagerOrAdmin)

  const salesData = sales.data as SalesDashboardDTO | undefined
  const conversionData = conversion.data as ConversionRatesDTO | undefined
  const performersData = (performers.data as TopPerformerDTO[] | undefined) ?? []
  const companiesData = (topCompanies.data as TopCompanyDTO[] | undefined) ?? []
  const forecastData = ((forecast.data as ForecastDTO | undefined)?.months) ?? []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <div className="flex gap-1 rounded-lg border border-border bg-card p-1">
          {(Object.keys(RANGE_LABELS) as Range[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                range === r
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {RANGE_LABELS[r]}
            </button>
          ))}
        </div>
      </div>

      {/* Overview cards */}
      {overview.isLoading ? (
        <Skeleton />
      ) : overview.data ? (
        <OverviewCards data={overview.data as DashboardOverviewDTO} />
      ) : null}

      {/* Revenue by month + Conversion */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-lg border border-border bg-card p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold">Ingresos por mes</h3>
          {sales.isLoading ? (
            <div className="h-48 animate-pulse rounded-lg bg-muted" />
          ) : salesData?.revenueByMonth && salesData.revenueByMonth.length > 0 ? (
            <SalesAreaChart data={salesData.revenueByMonth} />
          ) : (
            <p className="flex h-48 items-center justify-center text-sm text-muted-foreground">
              Sin datos de ingresos
            </p>
          )}
        </div>
        <div className="lg:col-span-1">
          {conversion.isLoading ? (
            <Skeleton />
          ) : conversionData ? (
            <ConversionCard data={conversionData} />
          ) : null}
        </div>
      </div>

      {/* Revenue by stage + Top performers */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold">Ingresos por etapa</h3>
          {sales.isLoading ? (
            <div className="h-48 animate-pulse rounded-lg bg-muted" />
          ) : salesData?.revenueByStage && salesData.revenueByStage.length > 0 ? (
            <StageBarChart data={salesData.revenueByStage} />
          ) : (
            <p className="flex h-48 items-center justify-center text-sm text-muted-foreground">
              Sin datos de etapas
            </p>
          )}
        </div>
        <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold">Top vendedores</h3>
          {performers.isLoading ? (
            <Skeleton />
          ) : (
            <TopPerformersTable data={performersData} />
          )}
        </div>
      </div>

      {/* Top companies + Forecast */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold">Top empresas</h3>
          {topCompanies.isLoading ? (
            <Skeleton />
          ) : (
            <TopCompaniesTable data={companiesData} />
          )}
        </div>
        <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold">Pronóstico</h3>
          {forecast.isLoading ? (
            <Skeleton />
          ) : (
            <ForecastTable data={forecastData} />
          )}
        </div>
      </div>
    </div>
  )
}
