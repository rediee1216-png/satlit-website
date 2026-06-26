"use client"

import { useEffect, useRef } from "react"
import { MapContainer, TileLayer, useMap } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

export type MapMarker = {
  id: string
  name: string
  lat: number
  lon: number
  category: string
}

const CATEGORY_COLORS: Record<string, string> = {
  station: "#dc2626",
  starlink: "#0891b2",
  weather: "#16a34a",
  science: "#7c3aed",
  other: "#2563eb",
}

function colorFor(category: string) {
  return CATEGORY_COLORS[category] ?? CATEGORY_COLORS.other
}

function dotIcon(category: string, selected: boolean) {
  const color = colorFor(category)
  const size = selected ? 16 : 9
  const ring = selected
    ? `box-shadow:0 0 0 4px ${color}33, 0 0 0 1.5px #fff;`
    : "box-shadow:0 0 0 1.5px #fff;"
  return L.divIcon({
    className: "sat-icon",
    html: `<div class="${selected ? "sat-pulse" : ""}" style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};${ring}"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

function SatLayer({
  markers,
  selectedId,
  onSelect,
}: {
  markers: MapMarker[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const map = useMap()
  const layerRef = useRef<L.LayerGroup | null>(null)
  const markersRef = useRef<Map<string, L.Marker>>(new Map())

  useEffect(() => {
    const group = L.layerGroup().addTo(map)
    layerRef.current = group
    return () => {
      group.remove()
      markersRef.current.clear()
    }
  }, [map])

  useEffect(() => {
    const group = layerRef.current
    if (!group) return
    const existing = markersRef.current
    const seen = new Set<string>()

    for (const m of markers) {
      seen.add(m.id)
      const selected = m.id === selectedId
      let marker = existing.get(m.id)
      if (!marker) {
        marker = L.marker([m.lat, m.lon], {
          icon: dotIcon(m.category, selected),
          title: m.name,
          riseOnHover: true,
          zIndexOffset: selected ? 1000 : 0,
        })
        marker.on("click", () => onSelect(m.id))
        marker.bindTooltip(m.name, { direction: "top", offset: [0, -6] })
        marker.addTo(group)
        existing.set(m.id, marker)
      } else {
        marker.setLatLng([m.lat, m.lon])
        marker.setIcon(dotIcon(m.category, selected))
        marker.setZIndexOffset(selected ? 1000 : 0)
      }
    }

    for (const [id, marker] of existing) {
      if (!seen.has(id)) {
        marker.remove()
        existing.delete(id)
      }
    }
  }, [markers, selectedId, onSelect])

  return null
}

function TrackLayer({ track, color }: { track: [number, number][][]; color: string }) {
  const map = useMap()
  const layerRef = useRef<L.LayerGroup | null>(null)

  useEffect(() => {
    const group = L.layerGroup().addTo(map)
    layerRef.current = group
    return () => {
      group.remove()
    }
  }, [map])

  useEffect(() => {
    const group = layerRef.current
    if (!group) return
    group.clearLayers()
    for (const seg of track) {
      L.polyline(seg, {
        color,
        weight: 2,
        opacity: 0.75,
        dashArray: "6 6",
      }).addTo(group)
    }
  }, [track, color])

  return null
}

function Recenter({ target }: { target: [number, number] | null }) {
  const map = useMap()
  useEffect(() => {
    if (target) {
      map.flyTo(target, Math.max(map.getZoom(), 3), { duration: 0.8 })
    }
  }, [target, map])
  return null
}

export default function SatelliteMap({
  markers,
  selectedId,
  onSelect,
  track,
  flyTo,
}: {
  markers: MapMarker[]
  selectedId: string | null
  onSelect: (id: string) => void
  track: [number, number][][]
  flyTo: [number, number] | null
}) {
  const selected = markers.find((m) => m.id === selectedId)
  const trackColor = selected ? colorFor(selected.category) : "#2563eb"

  return (
    <MapContainer
      center={[20, 0]}
      zoom={2}
      minZoom={2}
      maxZoom={8}
      worldCopyJump
      scrollWheelZoom
      style={{ height: "100%", width: "100%" }}
      attributionControl
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      <TrackLayer track={track} color={trackColor} />
      <SatLayer markers={markers} selectedId={selectedId} onSelect={onSelect} />
      <Recenter target={flyTo} />
    </MapContainer>
  )
}
