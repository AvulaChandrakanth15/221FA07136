"use client"

import { Link2, BarChart3, Upload } from "lucide-react"

interface SidebarProps {
  activeView: "shorten" | "batch" | "analytics"
  onViewChange: (view: "shorten" | "batch" | "analytics") => void
}

export function Sidebar({ activeView, onViewChange }: SidebarProps) {
  const menuItems = [
    {
      id: "shorten" as const,
      label: "Shorten URL",
      icon: Link2,
    },
    {
      id: "batch" as const,
      label: "Batch Shorten",
      icon: Upload,
    },
    {
      id: "analytics" as const,
      label: "Analytics",
      icon: BarChart3,
    },
  ]

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border p-6">
      <div className="mb-8">
        <h2 className="text-xl font-bold text-sidebar-foreground">LinkShort</h2>
        <p className="text-sm text-muted mt-1">Professional URL Management</p>
      </div>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = activeView === item.id

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
