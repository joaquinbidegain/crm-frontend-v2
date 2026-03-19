import { useState } from "react"
import { BarChart2, ChevronDown, ChevronUp, Loader2 } from "lucide-react"
import { usePublicationInsights } from "../hooks/usePublish"

const METRIC_LABELS: Record<string, { label: string; icon: string }> = {
  impressions:     { label: "Impresiones",   icon: "👁️" },
  reach:           { label: "Alcance",        icon: "📡" },
  likes:           { label: "Me gusta",       icon: "❤️" },
  comments:        { label: "Comentarios",    icon: "💬" },
  saved:           { label: "Guardados",      icon: "🔖" },
  shares:          { label: "Compartidos",    icon: "↗️" },
  engaged_users:   { label: "Interacciones",  icon: "🤝" },
}

interface Props {
  mediaId: string
  channel: string
}

export function PublicationInsights({ mediaId, channel }: Props) {
  const [open, setOpen] = useState(false)
  const { data, isLoading, error } = usePublicationInsights(open ? mediaId : undefined, open ? channel : undefined)

  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <BarChart2 className="h-3 w-3" />
        Estadísticas
        {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
      </button>

      {open && (
        <div className="mt-2">
          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" /> Cargando...
            </div>
          )}
          {error && (
            <p className="text-xs text-destructive">No se pudieron cargar las estadísticas.</p>
          )}
          {data && (
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
              {Object.entries(data.metrics).map(([key, value]) => {
                const meta = METRIC_LABELS[key] ?? { label: key, icon: "📊" }
                return (
                  <div key={key} className="rounded-md bg-muted/50 px-2 py-1.5 text-center">
                    <p className="text-base leading-none">{meta.icon}</p>
                    <p className="mt-0.5 text-sm font-semibold">{value.toLocaleString("es-AR")}</p>
                    <p className="text-xs text-muted-foreground">{meta.label}</p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
