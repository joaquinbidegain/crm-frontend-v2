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
  Download,
} from "lucide-react"
import {
  useDashboardOverview,
  useSalesDashboard,
  useConversionRates,
  useTopPerformers,
  useTopCompanies,
  useForecast,
  useVehicleSalesMetrics,
} from "@/features/dashboard/hooks/useDashboardStats"
import type { VehicleSalesMetrics } from "@/features/dashboard/api/dashboardApi"
import { Link } from "react-router-dom"
import { Car } from "lucide-react"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { useExportSales } from "@/features/excel/hooks/useExcel"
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
  const vehicleSales = useVehicleSalesMetrics(dateParams)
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

      {/* Vehicle Sales Panel */}
      {vehicleSales.data || vehicleSales.isLoading ? (
        <VehicleSalesPanel
          data={vehicleSales.data as VehicleSalesMetrics | undefined}
          isLoading={vehicleSales.isLoading}
        />
      ) : null}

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

// ── Vehicle Sales Panel ───────────────────────────────────────────────────────

const PAYMENT_LABELS: Record<string, string> = {
  CASH:      "Contado",
  FINANCING: "Financiamiento",
  TRANSFER:  "Transferencia",
  CHECK:     "Cheque",
}

function VehicleSalesPanel({
  data,
  isLoading,
}: {
  data: VehicleSalesMetrics | undefined
  isLoading: boolean
}) {
  const fmt = (n: number | null | undefined) =>
    n != null
      ? new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n)
      : "—"

  const exportSales = useExportSales()

  return (
    <div className="rounded-lg border border-border bg-card shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-border px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100 text-green-700">
          <Car className="h-4 w-4" />
        </div>
        <h3 className="text-sm font-semibold">Ventas de vehículos</h3>
        {data && (
          <span className="ml-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
            {data.vehiclesSold} {data.vehiclesSold === 1 ? "venta" : "ventas"}
          </span>
        )}
        <button
          onClick={() => exportSales.mutate()}
          disabled={exportSales.isPending}
          className="ml-auto inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs hover:bg-accent disabled:opacity-60"
        >
          <Download className="h-3 w-3" />
          Excel
        </button>
        <Link to="/vehicles?status=SOLD" className="text-xs text-primary hover:underline">
          Ver todos →
        </Link>
      </div>

      {isLoading ? (
        <div className="p-5">
          <div className="h-32 animate-pulse rounded-lg bg-muted" />
        </div>
      ) : !data || data.vehiclesSold === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted-foreground">
          Sin ventas en el período seleccionado.
        </p>
      ) : (
        <div className="p-5 space-y-5">
          {/* KPI row */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <KpiCard
              label="Facturación"
              value={fmt(data.totalRevenue)}
              sub="Suma de precios de venta"
              color="text-foreground"
            />
            <KpiCard
              label="Ganancia bruta"
              value={data.totalProfit != null ? fmt(data.totalProfit) : "Sin costo cargado"}
              sub={data.avgMarginPct != null ? `Margen ${data.avgMarginPct.toFixed(1)}%` : "Cargá el precio de costo"}
              color={data.totalProfit != null && data.totalProfit >= 0 ? "text-green-600" : "text-red-600"}
            />
            <KpiCard
              label="Precio promedio"
              value={fmt(data.avgSalePrice)}
              sub="Por vehículo vendido"
              color="text-foreground"
            />
            <KpiCard
              label="Costo total"
              value={data.totalCost != null ? fmt(data.totalCost) : "—"}
              sub={data.totalCost == null ? "Cargá precios de costo" : "Suma de costos"}
              color="text-muted-foreground"
            />
          </div>

          {/* Bottom: monthly chart + payment + top sales */}
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Monthly */}
            <div className="lg:col-span-2">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Facturación mensual</p>
              {data.byMonth.length === 0 ? (
                <p className="text-xs text-muted-foreground">Sin datos mensuales</p>
              ) : (
                <div className="flex items-end gap-1.5 h-24">
                  {data.byMonth.map(m => {
                    const maxRev = Math.max(...data.byMonth.map(x => x.revenue))
                    const pct = maxRev > 0 ? (m.revenue / maxRev) * 100 : 0
                    return (
                      <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                        <span className="text-[9px] text-muted-foreground">{fmt(m.revenue)}</span>
                        <div
                          className="w-full rounded-sm bg-green-500/70"
                          style={{ height: `${Math.max(pct, 4)}%` }}
                          title={`${m.month}: ${fmt(m.revenue)}${m.profit != null ? ` · ganancia ${fmt(m.profit)}` : ""}`}
                        />
                        <span className="text-[9px] text-muted-foreground">{m.month.slice(5)}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Payment method */}
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">Forma de pago</p>
              <div className="flex flex-col gap-1.5">
                {Object.entries(data.byPaymentMethod).map(([pm, count]) => {
                  const total = Object.values(data.byPaymentMethod).reduce((a, b) => a + b, 0)
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0
                  return (
                    <div key={pm} className="flex items-center gap-2 text-xs">
                      <div className="w-16 shrink-0 text-muted-foreground">{PAYMENT_LABELS[pm] ?? pm}</div>
                      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-green-500" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-10 text-right text-muted-foreground">{count} ({pct}%)</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Top sales table */}
          {data.topSales.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Top ventas del período {data.topSales[0]?.profit != null ? "(por ganancia)" : "(por precio)"}
              </p>
              <div className="overflow-x-auto rounded-md border border-border">
                <table className="w-full text-xs">
                  <thead className="bg-muted/40">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium text-muted-foreground">Vehículo</th>
                      <th className="px-3 py-2 text-left font-medium text-muted-foreground">Comprador</th>
                      <th className="px-3 py-2 text-right font-medium text-muted-foreground">Precio</th>
                      <th className="px-3 py-2 text-right font-medium text-muted-foreground">Ganancia</th>
                      <th className="px-3 py-2 text-left font-medium text-muted-foreground">Vendedor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.topSales.map(s => (
                      <tr key={s.saleNumber} className="hover:bg-muted/20">
                        <td className="px-3 py-2">
                          <Link to={`/vehicles/${s.vehicleId}`} className="text-primary hover:underline">
                            {s.vehicleName}
                          </Link>
                          <span className="ml-1 text-muted-foreground">#{s.saleNumber}</span>
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">{s.buyerName}</td>
                        <td className="px-3 py-2 text-right font-medium">{fmt(s.salePrice)}</td>
                        <td className={`px-3 py-2 text-right font-medium ${s.profit != null && s.profit >= 0 ? "text-green-600" : s.profit != null ? "text-red-600" : "text-muted-foreground"}`}>
                          {s.profit != null ? fmt(s.profit) : "—"}
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">{s.soldByName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function KpiCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`mt-0.5 text-base font-semibold ${color}`}>{value}</p>
      <p className="mt-0.5 text-[10px] text-muted-foreground">{sub}</p>
    </div>
  )
}
