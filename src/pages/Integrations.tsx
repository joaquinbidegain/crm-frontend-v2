import { ChannelSettings } from "@/features/integrations/whatsapp/components/ChannelSettings"

export function Integrations() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Integraciones</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Conectá y configurá los canales de comunicación y publicación del CRM.
        </p>
      </div>

      <div className="max-w-2xl rounded-lg border border-border bg-card p-6">
        <h2 className="mb-4 text-sm font-semibold">Canales de mensajería</h2>
        <ChannelSettings inline open onClose={() => {}} tabs={['connections']} />
      </div>
    </div>
  )
}
