"use client"

import { Search } from "lucide-react"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

const CATEGORY_COLORS: Record<string, string> = {
  station: "#dc2626",
  starlink: "#0891b2",
  weather: "#16a34a",
  science: "#7c3aed",
  other: "#2563eb",
}

export type ListItem = {
  id: string
  name: string
  category: string
  altKm: number | null
}

export function SatelliteList({
  lang,
  items,
  query,
  setQuery,
  selectedId,
  onSelect,
}: {
  lang: Lang
  items: ListItem[]
  query: string
  setQuery: (q: string) => void
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border p-3">
        <div className="flex items-center justify-between px-1 pb-2">
          <h2 className="text-sm font-semibold">{t(lang, "satellites")}</h2>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
            {items.length}
          </span>
        </div>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, "searchPlaceholder")}
            aria-label={t(lang, "searchPlaceholder")}
            className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30"
          />
        </div>
      </div>

      <ul className="flex-1 overflow-y-auto p-2">
        {items.map((item) => {
          const active = item.id === selectedId
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                aria-pressed={active}
                className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                  active ? "bg-primary/10 ring-1 ring-primary/30" : "hover:bg-muted"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: CATEGORY_COLORS[item.category] ?? CATEGORY_COLORS.other }}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{item.name}</span>
                  <span className="block font-mono text-xs text-muted-foreground">
                    #{item.id}
                  </span>
                </span>
                {item.altKm != null && (
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">
                    {Math.round(item.altKm)} km
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
