import { Link } from "react-router-dom"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { LogOut, User, Sun, Moon } from "lucide-react"
import { GlobalSearch } from "@/components/common/GlobalSearch"
import { NotificationBell } from "@/features/notifications/components/NotificationBell"
import { useTheme } from "@/hooks/useTheme"

export function Navbar() {
  const { user, logout } = useAuth()
  const { isDark, toggle } = useTheme()

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border bg-background px-4">
      <Link to="/" className="text-lg font-semibold text-foreground">
        CRM
      </Link>
      <div className="mx-4 flex-1 max-w-sm">
        <GlobalSearch />
      </div>
      <nav className="flex items-center gap-2">
        <Link
          to="/profile"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <User className="h-4 w-4" />
          {user?.fullName ?? user?.email}
        </Link>
        <button
          type="button"
          onClick={toggle}
          className="flex items-center rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
          aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <NotificationBell />
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <LogOut className="h-4 w-4" />
          Salir
        </button>
      </nav>
    </header>
  )
}
