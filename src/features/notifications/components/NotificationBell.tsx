import { useState } from "react"
import { Link } from "react-router-dom"
import { Bell } from "lucide-react"
import * as Popover from "@radix-ui/react-popover"
import { useQuery } from "@tanstack/react-query"
import { format, addHours, isAfter, isBefore } from "date-fns"
import { es } from "date-fns/locale/es"
import { tasksApi } from "@/features/tasks/api/tasksApi"
import { activitiesApi } from "@/features/activities/api/activitiesApi"
import { useAuth } from "@/features/auth/hooks/useAuth"
import type { TaskResponse } from "@/types/task"
import type { ActivityResponse } from "@/types/activity"

export function NotificationBell() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)

  const { data: overdueData } = useQuery({
    queryKey: ["tasks", "overdue", "bell"],
    queryFn: () => tasksApi.getOverdue({ size: 10 }),
  })

  const { data: pendingData } = useQuery({
    queryKey: ["tasks", "pending", "bell", user?.id],
    queryFn: () =>
      tasksApi.getByAssignedUser(user!.id, { size: 5 }),
    enabled: !!user?.id,
  })

  const { data: activitiesData } = useQuery({
    queryKey: ["activities", "upcoming", "bell"],
    queryFn: () => activitiesApi.getAll({ size: 50, page: 0 }),
  })

  const overdueTasks: TaskResponse[] = overdueData?.content ?? []
  const pendingTasks: TaskResponse[] = pendingData?.content ?? []

  // Filter activities in the next 24 hours
  const now = new Date()
  const in24h = addHours(now, 24)
  const upcomingActivities: ActivityResponse[] = (activitiesData?.content ?? []).filter((a) => {
    const d = new Date(a.activityDate)
    return isAfter(d, now) && isBefore(d, in24h)
  })

  const badgeCount = Math.min(overdueTasks.length, 99)
  const hasNotifications = overdueTasks.length > 0 || pendingTasks.length > 0 || upcomingActivities.length > 0

  function formatDate(dateStr?: string) {
    if (!dateStr) return ""
    try {
      return format(new Date(dateStr), "dd MMM", { locale: es })
    } catch {
      return ""
    }
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="relative flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
          aria-label="Notificaciones"
        >
          <Bell className="h-5 w-5" />
          {badgeCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
              {badgeCount}
            </span>
          )}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 w-80 rounded-lg border border-border bg-card shadow-lg outline-none"
        >
          <div className="border-b border-border px-4 py-3">
            <p className="text-sm font-semibold">Notificaciones</p>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {!hasNotifications ? (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                Sin notificaciones pendientes
              </p>
            ) : (
              <>
                {overdueTasks.length > 0 && (
                  <div>
                    <p className="bg-destructive/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-destructive">
                      Tareas vencidas
                    </p>
                    <ul className="divide-y divide-border">
                      {overdueTasks.map((t) => (
                        <li key={t.id}>
                          <Link
                            to="/tasks"
                            onClick={() => setOpen(false)}
                            className="flex items-start justify-between px-4 py-3 hover:bg-accent"
                          >
                            <span className="text-sm font-medium text-destructive line-clamp-2">
                              {t.title}
                            </span>
                            {t.dueDate && (
                              <span className="ml-3 shrink-0 text-xs text-destructive">
                                {formatDate(t.dueDate)}
                              </span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {pendingTasks.length > 0 && (
                  <div>
                    <p className="bg-muted px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Tareas pendientes
                    </p>
                    <ul className="divide-y divide-border">
                      {pendingTasks.map((t) => (
                        <li key={t.id}>
                          <Link
                            to="/tasks"
                            onClick={() => setOpen(false)}
                            className="flex items-start justify-between px-4 py-3 hover:bg-accent"
                          >
                            <span className="text-sm font-medium line-clamp-2">{t.title}</span>
                            {t.dueDate && (
                              <span className="ml-3 shrink-0 text-xs text-muted-foreground">
                                {formatDate(t.dueDate)}
                              </span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {upcomingActivities.length > 0 && (
                  <div>
                    <p className="bg-muted px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Actividades próximas (24h)
                    </p>
                    <ul className="divide-y divide-border">
                      {upcomingActivities.map((a) => (
                        <li key={a.id}>
                          <Link
                            to="/activities"
                            onClick={() => setOpen(false)}
                            className="flex items-start justify-between px-4 py-3 hover:bg-accent"
                          >
                            <span className="text-sm font-medium line-clamp-2">{a.subject}</span>
                            <span className="ml-3 shrink-0 text-xs text-muted-foreground">
                              {formatDate(a.activityDate)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex justify-between border-t border-border px-4 py-2">
            <Link
              to="/tasks"
              onClick={() => setOpen(false)}
              className="text-xs text-primary hover:underline"
            >
              Ver tareas
            </Link>
            <Link
              to="/activities"
              onClick={() => setOpen(false)}
              className="text-xs text-primary hover:underline"
            >
              Ver actividades
            </Link>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
