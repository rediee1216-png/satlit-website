"use client"

import { Satellite, Radio } from "lucide-react"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

export function SiteHeader({
  lang,
  setLang,
  count,
}: {
  lang: Lang
  setLang: (l: Lang) => void
  count: number
}) {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Satellite className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <p className="text-lg font-semibold tracking-tight">SatLit</p>
            <p className="text-xs text-muted-foreground">{t(lang, "brandTagline")}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 sm:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              {count > 0 ? `${count} ${t(lang, "tracking")}` : t(lang, "live")}
            </span>
            <Radio className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          </div>

          <div
            className="flex items-center rounded-full border border-border bg-background p-0.5"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => setLang("am")}
              aria-pressed={lang === "am"}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                lang === "am"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              አማ
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                lang === "en"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
