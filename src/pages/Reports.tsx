import { useState } from "react"
import { Download, BarChart2 } from "lucide-react"
import {
  useSalesDashboard,
  useConversionRates,
  useTeamActivity,
  useTopCompanies,
  useForecast,
} from "@/features/dashboard/hooks/useDashboardStats"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { exportToCsv } from "@/lib/exportCsv"
import type { DateRangeParams } from "@/features/dashboard/api/dashboardApi"

const RANGES = [
  { label: "Mes actual", days: 30 },
  { label: "Trimestre", days: 90 },
  { label: "Año", days: 365 },
]

function getDateRange(days: number): DateRangeParams {
  const endDate = new Date().toISOString().split("T")[0]
  const start = new Date()
  start.setDate(start.getDate() - days)
  const startDate = start.toISOString().split("T")[0]
  return { startDate, endDate }
}

export function Reports() {
  const { user } = useAuth()
  const [rangeDays, setRangeDays] = useState(30)
  const isPrivileged = user?.role === "ADMIN" || user?.role === "MANAGER"
  const dateRange = getDateRange(rangeDays)

  const { data: salesData, isLoading: salesLoading } = useSalesDashboard(dateRange)
  const { data: conversionData } = useConversionRates(dateRange, isPrivileged)
  const { data: teamData } = useTeamActivity(dateRange)
  const { data: companiesData } = useTopCompanies(10)
  const { data: forecastData } = useForecast(6, isPrivileged)

  const handleExportSales = () => {
    if (!salesData?.monthlySales) return
    exportToCsv("ventas.csv", salesData.monthlySales.map((m: any) => ({
      Mes: m.month ?? m.label,
      Ingresos: m.revenue ?? m.amount ?? 0,
      Oportunidades: m.count ?? 0,
    })))
  }

  const handleExportConversion = () => {
    if (!conversionData?.stageConversions) return
    exportToCsv("conversion.csv", conversionData.stageConversions.map((s: any) => ({
      Etapa: s.stageName,
      Oportunidades: s.count ?? 0,
      "Tasa (%)": s.conversionRate ?? 0,
    })))
  }

  const handleExportTeam = () => {
    if (!teamData?.members) return
    exportToCsv("actividad-equipo.csv", teamData.members.map((m: any) => ({
      Usuario: m.userName,
      Actividades: m.activityCount ?? 0,
      Tareas: m.taskCount ?? 0,
      "Opps ganadas": m.wonCount ?? 0,
    })))
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Reportes</h1>
        <div className="flex gap-2">
          {RANGES.map((r) => (
            <button
              key={r.days}
              onClick={() => setRangeDays(r.days)}
              className={`rounded-full px-3 py-1 text-sm ${
                rangeDays === r.days
                  ? "bg-primary text-primary-foreground"
                  : "border border-border hover:bg-accent"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sección Ventas */}
      <section className="rounded-lg border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <BarChart2 className="h-4 w-4" /> Ventas
          </h2>
          <button
            onClick={handleExportSales}
            className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent"
          >
            <Download className="h-3.5 w-3.5" /> Exportar
          </button>
        </div>
        {salesLoading ? (
          <LoadingSpinner />
        ) : salesData ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="pb-2 font-medium">Mes</th>
                <th className="pb-2 font-medium">Ingresos</th>
                <th className="pb-2 font-medium">Opps</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(salesData.monthlySales ?? []).map((m: any, i: number) => (
                <tr key={i}>
                  <td className="py-2">{m.month ?? m.label}</td>
                  <td className="py-2">${Number(m.revenue ?? m.amount ?? 0).toLocaleString()}</td>
                  <td className="py-2">{m.count ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-muted-foreground">Sin datos.</p>
        )}
      </section>

      {/* Sección Pipeline / Conversión */}
      {isPrivileged && conversionData && (
        <section className="rounded-lg border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">Conversión por etapa</h2>
            <button
              onClick={handleExportConversion}
              className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent"
            >
              <Download className="h-3.5 w-3.5" /> Exportar
            </button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="pb-2 font-medium">Etapa</th>
                <th className="pb-2 font-medium">Oportunidades</th>
                <th className="pb-2 font-medium">Tasa conversión</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(conversionData.stageConversions ?? []).map((s: any, i: number) => (
                <tr key={i}>
                  <td className="py-2">{s.stageName}</td>
                  <td className="py-2">{s.count ?? 0}</td>
                  <td className="py-2">{(s.conversionRate ?? 0).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Sección Actividad del equipo */}
      {isPrivileged && teamData && (
        <section className="rounded-lg border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">Actividad del equipo</h2>
            <button
              onClick={handleExportTeam}
              className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent"
            >
              <Download className="h-3.5 w-3.5" /> Exportar
            </button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="pb-2 font-medium">Usuario</th>
                <th className="pb-2 font-medium">Actividades</th>
                <th className="pb-2 font-medium">Tareas</th>
                <th className="pb-2 font-medium">Opps ganadas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(teamData.members ?? []).map((m: any, i: number) => (
                <tr key={i}>
                  <td className="py-2">{m.userName}</td>
                  <td className="py-2">{m.activityCount ?? 0}</td>
                  <td className="py-2">{m.taskCount ?? 0}</td>
                  <td className="py-2">{m.wonCount ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Top Empresas */}
      {companiesData && (
        <section className="rounded-lg border border-border bg-card p-6">
          <h2 className="mb-4 text-base font-semibold">Top empresas</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="pb-2 font-medium">Empresa</th>
                <th className="pb-2 font-medium">Valor total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(Array.isArray(companiesData) ? companiesData : []).map((c: any, i: number) => (
                <tr key={i}>
                  <td className="py-2">{c.companyName}</td>
                  <td className="py-2">${Number(c.totalValue ?? 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Forecast */}
      {isPrivileged && forecastData && (
        <section className="rounded-lg border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">Pronóstico de ventas</h2>
            <button
              onClick={() => {
                const months = (forecastData.months ?? forecastData) as any[]
                exportToCsv("forecast.csv", (Array.isArray(months) ? months : []).map((f: any) => ({
                  Mes: f.month,
                  "Valor esperado": f.expectedRevenue ?? f.amount ?? 0,
                  "Opps activas": f.opportunityCount ?? 0,
                })))
              }}
              className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent"
            >
              <Download className="h-3.5 w-3.5" /> Exportar
            </button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="pb-2 font-medium">Mes</th>
                <th className="pb-2 font-medium">Valor esperado</th>
                <th className="pb-2 font-medium">Oportunidades</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(Array.isArray(forecastData.months ?? forecastData) ? (forecastData.months ?? forecastData) : []).map((f: any, i: number) => (
                <tr key={i}>
                  <td className="py-2">{f.month}</td>
                  <td className="py-2">${Number(f.expectedRevenue ?? f.amount ?? 0).toLocaleString()}</td>
                  <td className="py-2">{f.opportunityCount ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  )
}
