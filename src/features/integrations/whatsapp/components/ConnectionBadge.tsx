import { useConnections } from '../hooks/useWhatsApp'

const CHANNEL_COLORS: Record<string, string> = {
  WHATSAPP: 'bg-green-500',
  TELEGRAM: 'bg-blue-500',
  INSTAGRAM: 'bg-pink-500',
  FACEBOOK_MESSENGER: 'bg-blue-700',
}

export function ConnectionBadge() {
  const { data: connections = [] } = useConnections()
  const active = connections.filter(c => c.active)

  return (
    <div className="flex items-center gap-3 px-4 py-2 text-xs text-muted-foreground">
      {active.length === 0 ? (
        <>
          <span className="inline-block h-2 w-2 rounded-full bg-red-400" />
          Sin canales activos
        </>
      ) : (
        active.map(conn => (
          <div key={conn.id} className="flex items-center gap-1.5">
            <span className={`inline-block h-2 w-2 rounded-full ${CHANNEL_COLORS[conn.channel]}`} />
            <span>{conn.displayName || conn.externalId}</span>
          </div>
        ))
      )}
    </div>
  )
}
