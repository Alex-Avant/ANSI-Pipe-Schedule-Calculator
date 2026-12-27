'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { ThemeToggle } from './theme-toggle'
import { Logo } from '@/components/brand/logo'
import { QuickAccessPopover } from '@/components/shared/quick-access-panel'
import { usePipeStore } from '@/store'
import { getTranslations } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Locale, UnitSystem } from '@/types'

export function Header() {
  const unitSystem = usePipeStore((s) => s.unitSystem)
  const setUnitSystem = usePipeStore((s) => s.setUnitSystem)
  const locale = usePipeStore((s) => s.locale)
  const setLocale = usePipeStore((s) => s.setLocale)
  const t = getTranslations(locale)

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const unitOptions: { value: UnitSystem; label: string }[] = [
    { value: 'dual', label: t.header.unitDual },
    { value: 'imperial', label: t.header.unitImperial },
    { value: 'metric', label: t.header.unitMetric },
  ]

  const localeOptions: { value: Locale; label: string }[] = [
    { value: 'en', label: 'EN' },
    { value: 'es', label: 'ES' },
  ]

  const unitControl = (
    <div
      role="group"
      aria-label={t.header.unitSystemAria}
      className="inline-flex items-center rounded-md border border-border bg-muted p-0.5"
    >
      {unitOptions.map((opt) => {
        const active = unitSystem === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => setUnitSystem(opt.value)}
            aria-pressed={active}
            className={cn(
              'touch-manipulation rounded-[5px] px-2 py-1 font-mono text-[11px] font-semibold tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:px-2.5',
              active
                ? 'bg-card text-primary shadow-xs ring-1 ring-border'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6">
        <Link
          href="/"
          aria-label={t.brand.homeAria}
          className="flex min-w-0 items-center rounded-md transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Logo showStandardBadge hideSubtitleOnMobile />
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Desktop unit system segmented control */}
          <div className="hidden sm:block">{unitControl}</div>

          {/* Language toggle (EN / ES) */}
          <div
            role="group"
            aria-label={t.header.languageAria}
            className="inline-flex items-center rounded-md border border-border bg-muted p-0.5"
          >
            {localeOptions.map((opt) => {
              const active = locale === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setLocale(opt.value)}
                  aria-pressed={active}
                  className={cn(
                    'touch-manipulation rounded-[5px] px-2 py-1 font-mono text-[11px] font-semibold tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    active
                      ? 'bg-card text-foreground shadow-xs ring-1 ring-border'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          <QuickAccessPopover />
          <ThemeToggle />
        </div>
      </div>

      {/* Mobile integrated unit toolbar strip */}
      <div className="flex items-center justify-between border-t border-border/70 bg-muted/35 px-4 py-1.5 sm:hidden">
        <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          {t.brand.standardBadge}
        </span>
        {unitControl}
      </div>
    </header>
  )
}
