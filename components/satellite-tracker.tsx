"use client"

import { useEffect, useMemo, useRef, useState, useCallback } from "react"
import dynamic from "next/dynamic"
import useSWR from "swr"
import { Loader2, AlertTriangle, RefreshCw } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { SatelliteList, type ListItem } from "@/components/satellite-list"
import { SatelliteDetail, type DetailData } from "@/components/satellite-detail"
import type { MapMarker } from "@/components/satellite-map"
import { buildSatInfo, getPosition, getGroundTrack, classify, type RawSat, type SatInfo } from "@/lib/orbit"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

const SatelliteMap = dynamic(() => import("@/components/satellite-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-muted">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-hidden="true" />
    </div>
  ),
})

const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error("request_failed")
    return r.json()
  })

export function SatelliteTracker() {
  const [lang, setLang] = useState<Lang>("am")
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [now, setNow] = useState<Date>(() => new Date())
  const [trackEpoch, setTrackEpoch] = useState(0)
  const [flyTo, setFlyTo] = useState<[number, number] | null>(null)

  const { data, error, isLoading, mutate } = useSWR<{ satellites: RawSat[] }>("/api/tle", fetcher, {
    revalidateOnFocus: false,
    refreshInterval: 30 * 60 * 1000,
  })

  // Build satellite records once per dataset.
  const sats = useMemo<SatInfo[]>(() => {
    if (!data?.satellites) return []
    return data.satellites
      .map(buildSatInfo)
      .filter((s): s is SatInfo => s !== null)
  }, [data])

  // Tick clock every second to advance positions.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  // Refresh the ground track periodically.
  useEffect(() => {
    const id = setInterval(() => setTrackEpoch((e) => e + 1), 20 * 1000)
    return () => clearInterval(id)
  }, [])

  // Live positions for every satellite at the current instant.
  const positions = useMemo(() => {
    const map = new Map<string, { lat: number; lon: number; altKm: number; speedKmS: number }>()
    for (const s of sats) {
      const p = getPosition(s.satrec, now)
      if (p) map.set(s.id, p)
    }
    return map
  }, [sats, now])

  const markers = useMemo<MapMarker[]>(() => {
    const out: MapMarker[] = []
    for (const s of sats) {
      const p = positions.get(s.id)
      if (!p) continue
      out.push({ id: s.id, name: s.name, lat: p.lat, lon: p.lon, category: classify(s.name) })
    }
    return out
  }, [sats, positions])

  const listItems = useMemo<ListItem[]>(() => {
    const q = query.trim().toLowerCase()
    const items: ListItem[] = sats
      .filter((s) => (q ? s.name.toLowerCase().includes(q) || s.id.includes(q) : true))
      .map((s) => {
        const p = positions.get(s.id)
        return {
          id: s.id,
          name: s.name,
          category: classify(s.name),
          altKm: p ? p.altKm : null,
        }
      })
    // Selected satellite floats to the top for quick reference.
    items.sort((a, b) => {
      if (a.id === selectedId) return -1
      if (b.id === selectedId) return 1
      return a.name.localeCompare(b.name)
    })
    return items
  }, [sats, positions, query, selectedId])

  const detail = useMemo<DetailData | null>(() => {
    if (!selectedId) return null
    const s = sats.find((x) => x.id === selectedId)
    const p = positions.get(selectedId)
    if (!s || !p) return null
    return {
      id: s.id,
      name: s.name,
      category: classify(s.name),
      lat: p.lat,
      lon: p.lon,
      altKm: p.altKm,
      speedKmS: p.speedKmS,
      inclinationDeg: s.inclinationDeg,
      periodMin: s.periodMin,
    }
  }, [selectedId, sats, positions])

  // Ground track recomputed only when selection or epoch changes (expensive).
  const track = useMemo<[number, number][][]>(() => {
    if (!selectedId) return []
    const s = sats.find((x) => x.id === selectedId)
    if (!s) return []
    return getGroundTrack(s.satrec, new Date(), Math.max(s.periodMin || 95, 90))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, trackEpoch, sats])

  const handleSelect = useCallback(
    (id: string) => {
      setSelectedId(id)
      setTrackEpoch((e) => e + 1)
    },
    [],
  )

  // When the selection changes, fly the map to its current position once.
  const lastFly = useRef<string | null>(null)
  useEffect(() => {
    if (!selectedId) return
    if (lastFly.current === selectedId) return
    const p = positions.get(selectedId)
    if (p) {
      setFlyTo([p.lat, p.lon])
      lastFly.current = selectedId
    }
  }, [selectedId, positions])

  return (
    <div className="flex h-dvh flex-col bg-background">
      <SiteHeader lang={lang} setLang={setLang} count={markers.length} />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 overflow-hidden p-4 sm:px-6 lg:flex-row">
        {/* Left: list */}
        <aside className="flex h-64 shrink-0 flex-col overflow-hidden rounded-xl border border-border bg-card lg:h-auto lg:w-72">
          <SatelliteList
            lang={lang}
            items={listItems}
            query={query}
            setQuery={setQuery}
            selectedId={selectedId}
            onSelect={handleSelect}
          />
        </aside>

        {/* Center: map */}
        <section className="relative min-h-[320px] flex-1 overflow-hidden rounded-xl border border-border bg-card">
          {isLoading && (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3">
              <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">{t(lang, "loading")}</p>
            </div>
          )}

          {error && !isLoading && (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <AlertTriangle className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
              </div>
              <div>
                <p className="font-semibold">{t(lang, "errorTitle")}</p>
                <p className="mt-1 max-w-xs text-pretty text-sm text-muted-foreground">
                  {t(lang, "errorBody")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => mutate()}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                {t(lang, "retry")}
              </button>
            </div>
          )}

          {!isLoading && !error && (
            <SatelliteMap
              markers={markers}
              selectedId={selectedId}
              onSelect={handleSelect}
              track={track}
              flyTo={flyTo}
            />
          )}
        </section>

        {/* Right: detail */}
        <aside className="flex h-auto shrink-0 flex-col overflow-hidden rounded-xl border border-border bg-card lg:w-80">
          <SatelliteDetail lang={lang} data={detail} />
        </aside>
      </main>

      <footer className="border-t border-border bg-card py-3">
        <p className="px-4 text-center text-xs text-muted-foreground sm:px-6">
          {t(lang, "footer")}
          {data && (
            <span className="ml-1">
              · {t(lang, "updated")} {now.toLocaleTimeString(lang === "am" ? "am-ET" : "en-US")}
            </span>
          )}
        </p>
      </footer>
    </div>
  )
}
