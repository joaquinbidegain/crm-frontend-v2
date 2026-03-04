import { Link } from "react-router-dom"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { LogOut, User } from "lucide-react"

export function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border bg-background px-4">
      <Link to="/" className="text-lg font-semibold text-foreground">
        CRM
      </Link>
      <nav className="flex items-center gap-4">
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <User className="h-4 w-4" />
          {user?.fullName ?? user?.email}
        </span>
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
