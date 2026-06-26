"use client"

import { Gauge, Mountain, Globe2, Orbit, Compass, Hash, MapPin } from "lucide-react"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

export type DetailData = {
  id: string
  name: string
  category: string
  lat: number
  lon: number
  altKm: number
  speedKmS: number
  inclinationDeg: number
  periodMin: number
}

const CATEGORY_COLORS: Record<string, string> = {
  station: "#dc2626",
  starlink: "#0891b2",
  weather: "#16a34a",
  science: "#7c3aed",
  other: "#2563eb",
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <div className="mb-1 flex items-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <p className="font-mono text-sm font-semibold tabular-nums">{value}</p>
    </div>
  )
}

export function SatelliteDetail({ lang, data }: { lang: Lang; data: DetailData | null }) {
  if (!data) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <MapPin className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
        </div>
        <p className="text-sm text-muted-foreground">{t(lang, "selectSat")}</p>
      </div>
    )
  }

  const color = CATEGORY_COLORS[data.category] ?? CATEGORY_COLORS.other

  return (
    <div className="flex h-full flex-col overflow-y-auto p-4">
      <div className="mb-4 flex items-start gap-3">
        <span
          className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
          style={{ background: color }}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <h2 className="text-balance text-lg font-semibold leading-tight">{data.name}</h2>
          <p className="font-mono text-xs text-muted-foreground">
            {t(lang, "noradId")} #{data.id}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Stat
          icon={<Mountain className="h-3.5 w-3.5" aria-hidden="true" />}
          label={t(lang, "altitude")}
          value={`${data.altKm.toFixed(1)} km`}
        />
        <Stat
          icon={<Gauge className="h-3.5 w-3.5" aria-hidden="true" />}
          label={t(lang, "velocity")}
          value={`${data.speedKmS.toFixed(2)} km/s`}
        />
        <Stat
          icon={<Globe2 className="h-3.5 w-3.5" aria-hidden="true" />}
          label={t(lang, "latitude")}
          value={`${data.lat.toFixed(3)}°`}
        />
        <Stat
          icon={<Compass className="h-3.5 w-3.5" aria-hidden="true" />}
          label={t(lang, "longitude")}
          value={`${data.lon.toFixed(3)}°`}
        />
        <Stat
          icon={<Orbit className="h-3.5 w-3.5" aria-hidden="true" />}
          label={t(lang, "orbitalPeriod")}
          value={`${data.periodMin.toFixed(1)} ${t(lang, "minutes")}`}
        />
        <Stat
          icon={<Hash className="h-3.5 w-3.5" aria-hidden="true" />}
          label={t(lang, "inclination")}
          value={`${data.inclinationDeg.toFixed(2)}°`}
        />
      </div>

      <div className="mt-4 rounded-lg border border-border bg-muted/50 p-3">
        <h3 className="mb-1 text-xs font-semibold">{t(lang, "aboutTitle")}</h3>
        <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
          {t(lang, "aboutBody")}
        </p>
      </div>
    </div>
  )
}
