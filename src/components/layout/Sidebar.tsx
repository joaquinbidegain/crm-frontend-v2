import { NavLink } from "react-router-dom"
import {
  LayoutDashboard,
  Building2,
  Users,
  Target,
  GitBranch,
  Calendar,
  CheckSquare,
  BarChart2,
  UserCog,
  MessageCircle,
  Package,
  FileText,
  Car,
  Plug,
  ShoppingBag,
  Landmark,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { useModules } from "@/hooks/useModules"
import { useConversations } from "@/features/integrations/whatsapp/hooks/useWhatsApp"

interface NavItem {
  to: string
  label: string
  icon: React.ElementType
  badge?: number
}

interface NavGroup {
  label: string
  items: NavItem[]
}

const navLinkCls = ({ isActive }: { isActive: boolean }) =>
  cn(
    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
    isActive
      ? "bg-primary text-primary-foreground"
      : "text-muted-foreground hover:bg-accent hover:text-foreground"
  )

export function Sidebar() {
  const { user } = useAuth()
  const { data: modules } = useModules()
  const isAdmin = user?.role === "ADMIN"
  const isPrivileged = isAdmin || user?.role === "MANAGER"

  const { data: conversations = [] } = useConversations()
  const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount ?? 0), 0)

  const groups: NavGroup[] = [
    {
      label: "CRM",
      items: [
        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/companies", label: "Empresas", icon: Building2 },
        { to: "/contacts", label: "Contactos", icon: Users },
        { to: "/opportunities", label: "Oportunidades", icon: Target },
        { to: "/pipeline", label: "Pipeline", icon: GitBranch },
      ],
    },
    {
      label: "Gestión",
      items: [
        { to: "/activities",   label: "Actividades",   icon: Calendar },
        { to: "/tasks",        label: "Tareas",         icon: CheckSquare },
        { to: "/financing",    label: "Financiamiento", icon: Landmark },
      ],
    },
    ...(modules?.inventory ? [{
      label: "Inventario",
      items: [
        { to: "/inventory", label: "Inventario", icon: Package },
        { to: "/quotes", label: "Cotizaciones", icon: FileText },
      ],
    }] : []),
    ...(modules?.vehicles ? [{
      label: "Vehículos",
      items: [
        { to: "/vehicles", label: "Vehículos", icon: Car },
      ],
    }] : []),
    ...(isPrivileged ? [{
      label: "Análisis",
      items: [
        { to: "/reports", label: "Reportes", icon: BarChart2 },
      ],
    }] : []),
    ...(isPrivileged ? [{
      label: "Canales",
      items: [
        { to: "/comunicaciones", label: "Comunicaciones", icon: MessageCircle, badge: totalUnread },
        { to: "/mercadolibre", label: "MercadoLibre", icon: ShoppingBag },
      ],
    }] : []),
    ...(isAdmin ? [{
      label: "Admin",
      items: [
        { to: "/users", label: "Usuarios", icon: UserCog },
        { to: "/integrations", label: "Integraciones", icon: Plug },
      ],
    }] : []),
  ]

  return (
    <aside className="flex w-56 flex-col border-r border-border bg-card">
      <nav className="flex flex-col gap-4 p-2 py-3">
        {groups.map(group => (
          <div key={group.label}>
            <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
              {group.label}
            </p>
            <div className="flex flex-col gap-0.5">
              {group.items.map(({ to, label, icon: Icon, badge }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === "/dashboard"}
                  className={navLinkCls}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="flex-1">{label}</span>
                  {badge != null && badge > 0 && (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-bold text-destructive-foreground">
                      {badge > 99 ? "99+" : badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  )
}
