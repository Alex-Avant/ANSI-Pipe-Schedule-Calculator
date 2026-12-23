'use client'

import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import { PipeSelector } from './pipe-selector'
import { ScheduleSelector, ScheduleChips } from './schedule-selector'
import { LengthSelector } from './length-selector'
import { QuantitySelector } from './quantity-selector'
import { usePipeStore } from '@/store'
import { getTranslations } from '@/lib/i18n'
import { getApproxDN } from '@/lib/pipe-data'

const FEET_TO_METERS = 0.3048

export function ParameterConsole() {
  const {
    selectedSize,
    selectedSchedule,
    unitSystem,
    locale,
    applySelection,
    setTotalLength,
    setLengthUnit,
    setQuantity,
  } = usePipeStore()
  const t = getTranslations(locale)

  function handleReset() {
    if (unitSystem === 'metric') {
      setLengthUnit('m')
      setTotalLength(+(6 / FEET_TO_METERS).toFixed(4))
    } else {
      setLengthUnit('ft')
      setTotalLength(20)
    }
    setQuantity(1)
    applySelection('4', '40')
  }

  return (
    <section
      aria-label={t.controls.consoleTitle}
      className="overflow-hidden rounded-lg border border-border bg-card shadow-xs"
    >
      <div className="flex items-center justify-between border-b border-border bg-muted/50 px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
            {t.controls.consoleTitle}
          </h2>
          {selectedSize && selectedSchedule && (
            <span className="font-data hidden rounded border border-border bg-card px-2 py-0.5 text-[11px] font-semibold text-muted-foreground sm:inline-block">
              NPS {selectedSize}&quot; · DN {getApproxDN(selectedSize)} · SCH {selectedSchedule}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleReset}
          aria-label={t.controls.resetAria}
          className="inline-flex touch-manipulation items-center gap-1.5 rounded px-2 py-1 font-mono text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <RotateCcw className="h-3 w-3" />
          <span>{t.controls.reset}</span>
        </button>
      </div>

      <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
        <PipeSelector />
        <ScheduleSelector />
        <LengthSelector />
        <QuantitySelector />
      </div>

      <ScheduleChips />
    </section>
  )
}
