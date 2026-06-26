import { NextResponse } from "next/server"

export const revalidate = 1800 // cache orbital data for 30 minutes

type Sat = {
  id: string
  name: string
  line1: string
  line2: string
}

// Celestrak "visual" group: the brightest, most-tracked satellites.
const SOURCE = "https://celestrak.org/NORAD/elements/gp.php?GROUP=visual&FORMAT=tle"

function parseTle(raw: string): Sat[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.length > 0)

  const sats: Sat[] = []
  for (let i = 0; i + 2 < lines.length + 1; i += 3) {
    const name = lines[i]
    const line1 = lines[i + 1]
    const line2 = lines[i + 2]
    if (!name || !line1 || !line2) break
    if (!line1.startsWith("1 ") || !line2.startsWith("2 ")) continue
    const id = line2.slice(2, 7).trim()
    sats.push({ id, name: name.trim(), line1, line2 })
  }
  return sats
}

export async function GET() {
  try {
    const res = await fetch(SOURCE, {
      next: { revalidate: 1800 },
      headers: { "User-Agent": "satlit-tracker/1.0" },
    })

    if (!res.ok) {
      return NextResponse.json({ error: "upstream_error", status: res.status }, { status: 502 })
    }

    const raw = await res.text()
    const sats = parseTle(raw)

    if (sats.length === 0) {
      return NextResponse.json({ error: "empty_data" }, { status: 502 })
    }

    return NextResponse.json({ satellites: sats, fetchedAt: new Date().toISOString() })
  } catch {
    return NextResponse.json({ error: "fetch_failed" }, { status: 502 })
  }
}
