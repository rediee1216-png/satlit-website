import * as satellite from "satellite.js"

export type RawSat = {
  id: string
  name: string
  line1: string
  line2: string
}

export type SatPosition = {
  lat: number
  lon: number
  altKm: number
  speedKmS: number
}

export type SatInfo = {
  id: string
  name: string
  line1: string
  line2: string
  satrec: satellite.SatRec
  inclinationDeg: number
  periodMin: number
}

// Prepare a satellite record + static orbital characteristics from TLE lines.
export function buildSatInfo(raw: RawSat): SatInfo | null {
  try {
    const satrec = satellite.twoline2satrec(raw.line1, raw.line2)
    // Mean motion (rev/day) sits in line2 columns 53-63.
    const meanMotion = Number.parseFloat(raw.line2.slice(52, 63))
    const periodMin = meanMotion > 0 ? 1440 / meanMotion : 0
    const inclinationDeg = Number.parseFloat(raw.line2.slice(8, 16))
    return {
      id: raw.id,
      name: raw.name,
      line1: raw.line1,
      line2: raw.line2,
      satrec,
      inclinationDeg: Number.isFinite(inclinationDeg) ? inclinationDeg : 0,
      periodMin: Number.isFinite(periodMin) ? periodMin : 0,
    }
  } catch {
    return null
  }
}

// Compute geodetic position + speed at a given time.
export function getPosition(satrec: satellite.SatRec, date: Date): SatPosition | null {
  try {
    const pv = satellite.propagate(satrec, date)
    if (!pv || typeof pv.position === "boolean" || typeof pv.velocity === "boolean") {
      return null
    }
    const gmst = satellite.gstime(date)
    const geo = satellite.eciToGeodetic(pv.position, gmst)
    const lat = satellite.degreesLat(geo.latitude)
    const lon = satellite.degreesLong(geo.longitude)
    const v = pv.velocity
    const speedKmS = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z)
    return { lat, lon, altKm: geo.height, speedKmS }
  } catch {
    return null
  }
}

// Build a ground track (list of lat/lon) over a time window centred on `center`.
// Returns segments split at the antimeridian so polylines don't wrap across the map.
export function getGroundTrack(
  satrec: satellite.SatRec,
  center: Date,
  spanMinutes = 95,
  stepSeconds = 30,
): [number, number][][] {
  const segments: [number, number][][] = []
  let current: [number, number][] = []
  const start = center.getTime() - (spanMinutes / 2) * 60_000
  const total = spanMinutes * 60
  let prevLon: number | null = null

  for (let s = 0; s <= total; s += stepSeconds) {
    const d = new Date(start + s * 1000)
    const pos = getPosition(satrec, d)
    if (!pos) continue
    if (prevLon !== null && Math.abs(pos.lon - prevLon) > 180) {
      if (current.length > 1) segments.push(current)
      current = []
    }
    current.push([pos.lat, pos.lon])
    prevLon = pos.lon
  }
  if (current.length > 1) segments.push(current)
  return segments
}

export function classify(name: string): string {
  const n = name.toUpperCase()
  if (n.includes("ISS") || n.includes("ZARYA") || n.includes("CSS") || n.includes("TIANGONG")) {
    return "station"
  }
  if (n.includes("STARLINK")) return "starlink"
  if (n.includes("NOAA") || n.includes("METEOR") || n.includes("GOES")) return "weather"
  if (n.includes("HST") || n.includes("HUBBLE") || n.includes("TELESCOPE")) return "science"
  return "other"
}
