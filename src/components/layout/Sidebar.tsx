import { NavLink } from "react-router-dom"
import {
  LayoutDashboard,
  Building2,
  Users,
  Target,
  GitBranch,
  Calendar,
  CheckSquare,
} from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/companies", label: "Empresas", icon: Building2 },
  { to: "/contacts", label: "Contactos", icon: Users },
  { to: "/opportunities", label: "Oportunidades", icon: Target },
  { to: "/pipeline", label: "Pipeline", icon: GitBranch },
  { to: "/activities", label: "Actividades", icon: Calendar },
  { to: "/tasks", label: "Tareas", icon: CheckSquare },
]

export function Sidebar() {
  return (
    <aside className="flex w-56 flex-col border-r border-border bg-card">
      <nav className="flex flex-col gap-1 p-2">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
