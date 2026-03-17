import type { CSSProperties, ReactNode } from "react"

interface BadgeProps {
  children: ReactNode
  variant?: "primary" | "success" | "warning" | "danger" | "muted"
  className?: string
  style?: CSSProperties
}

const variantClasses: Record<string, string> = {
  primary: "bg-blue-100 text-blue-700",
  success: "bg-green-100 text-green-700",
  warning: "bg-yellow-100 text-yellow-700",
  danger: "bg-red-100 text-red-700",
  muted: "bg-muted text-muted-foreground",
}

export function Badge({ children, variant = "muted", className = "", style }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${variantClasses[variant] ?? ""} ${className}`}
      style={style}
    >
      {children}
    </span>
  )
}
