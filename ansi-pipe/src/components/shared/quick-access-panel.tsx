'use client'

import { useEffect, useRef, useState } from 'react'
import { Bookmark, Clock, Trash2, ArrowUpRight, History } from 'lucide-react'
import { usePipeStore } from '@/store'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getTranslations } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const FEET_TO_METERS = 0.3048
const LB_TO_KG = 0.453592

function formatNumber(value: number, maxFractionDigits = 2): string {
  if (!isFinite(value)) return '0'
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: maxFractionDigits,
  }).format(value)
}

interface QuickAccessPanelProps {
  onSelect?: () => void
  className?: string
}

export function QuickAccessPanel({ onSelect, className }: QuickAccessPanelProps) {
  const {
    history,
    favorites,
    selectedSize,
    selectedSchedule,
    clearHistory,
    removeFavorite,
    applySelection,
    unitSystem,
    locale,
  } = usePipeStore()
  const [tab, setTab] = useState<'recent' | 'saved'>('recent')
  const t = getTranslations(locale).sidebar

  function handleSelect(size: string, schedule: string) {
    applySelection(size, schedule)
    onSelect?.()
  }

  return (
    <Card className={cn('overflow-hidden', className)}>
      <div
        role="tablist"
        className="grid grid-cols-2 border-b border-border bg-muted/40"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'recent'}
          onClick={() => setTab('recent')}
          className={cn(
            'inline-flex min-w-0 touch-manipulation items-center justify-center gap-1.5 border-b-2 px-2 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors',
            tab === 'recent'
              ? 'border-primary bg-card text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.recentTab}</span>
          <span className="font-data shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] leading-none text-muted-foreground">
            {history.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'saved'}
          onClick={() => setTab('saved')}
          className={cn(
            'inline-flex min-w-0 touch-manipulation items-center justify-center gap-1.5 border-b-2 border-l border-l-border px-2 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors',
            tab === 'saved'
              ? 'border-b-primary bg-card text-foreground'
              : 'border-b-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          <Bookmark className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.favoritesTab}</span>
          <span className="font-data shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] leading-none text-muted-foreground">
            {favorites.length}
          </span>
        </button>
      </div>

      <div className="p-2.5">
        {tab === 'recent' ? (
          history.length === 0 ? (
            <p className="px-2 py-6 text-center text-xs text-muted-foreground">
              {t.emptyHistory}
            </p>
          ) : (
            <>
              <div className="mb-1.5 flex items-center justify-end px-1">
                <button
                  type="button"
                  onClick={clearHistory}
                  aria-label={t.clearHistoryAria}
                  className="inline-flex touch-manipulation items-center gap-1 rounded px-2 py-1 font-mono text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>{t.clearHistory}</span>
                </button>
              </div>
              <ScrollArea className="max-h-72">
                <div className="space-y-1">
                  {history.map((entry) => {
                    const isCurrent =
                      entry.pipeSize === selectedSize &&
                      entry.schedule === selectedSchedule
                    const lengthText =
                      entry.lengthFeet !== undefined
                        ? unitSystem === 'metric'
                          ? `${formatNumber(entry.lengthFeet * FEET_TO_METERS)} m`
                          : `${formatNumber(entry.lengthFeet)} ft`
                        : null
                    const weightText =
                      entry.totalWeightLb !== undefined
                        ? unitSystem === 'metric'
                          ? `${formatNumber(entry.totalWeightLb * LB_TO_KG, 1)} kg`
                          : `${formatNumber(entry.totalWeightLb, 1)} lb`
                        : null
                    const qtyUnit = entry.quantity === 1 ? t.pc : t.pcs

                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => handleSelect(entry.pipeSize, entry.schedule)}
                        aria-label={`${t.restoreAria} NPS ${entry.pipeSize}" SCH ${entry.schedule}`}
                        className={cn(
                          'group flex w-full touch-manipulation items-center justify-between gap-2 rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                          isCurrent
                            ? 'border-primary/30 bg-primary/[0.06] dark:bg-primary/15'
                            : 'border-transparent hover:border-border hover:bg-muted/60'
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-data truncate text-xs font-semibold text-foreground">
                            NPS {entry.pipeSize}&quot;{' '}
                            <span className="text-primary">SCH {entry.schedule}</span>
                          </p>
                          {lengthText && entry.quantity !== undefined && (
                            <p className="font-data mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted-foreground">
                              <span>
                                {lengthText} × {formatNumber(entry.quantity)} {qtyUnit}
                              </span>
                              {weightText && (
                                <span className="text-foreground/80">· {weightText}</span>
                              )}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-50 transition-opacity group-hover:opacity-100" />
                      </button>
                    )
                  })}
                </div>
              </ScrollArea>
            </>
          )
        ) : favorites.length === 0 ? (
          <p className="px-2 py-6 text-center text-xs text-muted-foreground">
            {t.emptyFavorites}
          </p>
        ) : (
          <ScrollArea className="max-h-72">
            <div className="space-y-1">
              {favorites.map((entry) => {
                const isCurrent =
                  entry.pipeSize === selectedSize &&
                  entry.schedule === selectedSchedule
                return (
                  <div
                    key={entry.id}
                    className={cn(
                      'group flex items-center justify-between gap-2 rounded-md border px-3 py-2 transition-colors',
                      isCurrent
                        ? 'border-primary/30 bg-primary/[0.06] dark:bg-primary/15'
                        : 'border-transparent hover:border-border hover:bg-muted/60'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelect(entry.pipeSize, entry.schedule)}
                      className="min-w-0 flex-1 text-left focus-visible:outline-none"
                      aria-label={`${t.restoreAria} NPS ${entry.pipeSize}" SCH ${entry.schedule}`}
                    >
                      <span className="font-data text-xs font-semibold text-foreground">
                        NPS {entry.pipeSize}&quot;
                      </span>
                      <span className="font-data ml-2 text-xs font-semibold text-primary">
                        SCH {entry.schedule}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFavorite(entry.id)}
                      aria-label={`${t.removeFavAria} NPS ${entry.pipeSize}" SCH ${entry.schedule}`}
                      className="touch-manipulation rounded p-1 text-muted-foreground transition-colors hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        )}
      </div>
    </Card>
  )
}

export function QuickAccessPopover() {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const favoritesCount = usePipeStore((s) => s.favorites.length)
  const locale = usePipeStore((s) => s.locale)
  const t = getTranslations(locale).sidebar

  useEffect(() => {
    if (!open) return

    function handlePointerDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`${t.recentTab} / ${t.favoritesTab}`}
        title={`${t.recentTab} / ${t.favoritesTab}`}
        className={cn(
          'relative h-9 w-9 rounded-md border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
          open && 'border-primary/50 bg-muted text-primary'
        )}
      >
        <History className="h-4 w-4" />
        {favoritesCount > 0 && (
          <span
            aria-hidden="true"
            className="font-data absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-primary-foreground"
          >
            {favoritesCount}
          </span>
        )}
      </Button>

      {open && (
        <div
          role="dialog"
          aria-label={`${t.recentTab} / ${t.favoritesTab}`}
          className="fixed inset-x-4 top-[3.75rem] z-50 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80"
        >
          <QuickAccessPanel
            onSelect={() => setOpen(false)}
            className="shadow-xl ring-1 ring-border"
          />
        </div>
      )}
    </div>
  )
}
