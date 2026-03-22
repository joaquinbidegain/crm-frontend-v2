import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Mail, MessageSquare, CheckCircle2, XCircle } from "lucide-react"
import { useEmailHistory, useSmsHistory } from "../hooks/useCommunications"
import type { EmailLogResponse, SmsLogResponse } from "@/types/communications"

interface Props {
  entityType: string
  entityId: number
}

export function MessageHistory({ entityType, entityId }: Props) {
  const { data: emails = [] } = useEmailHistory(entityType, entityId)
  const { data: smsList = [] } = useSmsHistory(entityType, entityId)

  type Entry =
    | { kind: "email"; data: EmailLogResponse }
    | { kind: "sms";   data: SmsLogResponse }

  const entries: Entry[] = [
    ...emails.map(e => ({ kind: "email" as const, data: e })),
    ...smsList.map(s => ({ kind: "sms" as const, data: s })),
  ].sort((a, b) => new Date(b.data.createdAt).getTime() - new Date(a.data.createdAt).getTime())

  if (entries.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Sin mensajes enviados.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {entries.map(entry => (
        entry.kind === "email"
          ? <EmailEntry key={`email-${entry.data.id}`} log={entry.data} />
          : <SmsEntry key={`sms-${entry.data.id}`} log={entry.data} />
      ))}
    </div>
  )
}

function EmailEntry({ log }: { log: EmailLogResponse }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-medium">{log.subject}</p>
            <p className="text-xs text-muted-foreground">
              Para: {log.toAddress}
              {log.ccAddress && ` · CC: ${log.ccAddress}`}
            </p>
          </div>
        </div>
        <StatusIcon status={log.status} />
      </div>
      <p className="mt-2 whitespace-pre-wrap text-xs text-muted-foreground line-clamp-3">
        {log.bodyText}
      </p>
      <p className="mt-1.5 text-xs text-muted-foreground">
        {log.sentByName && `${log.sentByName} · `}
        {format(new Date(log.createdAt), "dd MMM yyyy HH:mm", { locale: es })}
      </p>
    </div>
  )
}

function SmsEntry({ log }: { log: SmsLogResponse }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 shrink-0 text-green-600" />
          <div>
            <p className="text-sm font-medium">SMS a {log.toNumber}</p>
          </div>
        </div>
        <StatusIcon status={log.status} />
      </div>
      <p className="mt-2 whitespace-pre-wrap text-xs text-muted-foreground">
        {log.body}
      </p>
      <p className="mt-1.5 text-xs text-muted-foreground">
        {log.sentByName && `${log.sentByName} · `}
        {format(new Date(log.createdAt), "dd MMM yyyy HH:mm", { locale: es })}
      </p>
    </div>
  )
}

function StatusIcon({ status }: { status: "SENT" | "FAILED" }) {
  return status === "SENT"
    ? <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" />
    : <XCircle className="h-4 w-4 shrink-0 text-destructive" />
}
