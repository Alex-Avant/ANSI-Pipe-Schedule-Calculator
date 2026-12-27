'use client'

import { RotateCcw } from 'lucide-react'
import { PipeSelector } from './pipe-selector'
import { ScheduleSelector } from './schedule-selector'
import { LengthSelector } from './length-selector'
import { QuantitySelector } from './quantity-selector'
import { usePipeStore } from '@/store'
import { getTranslations } from '@/lib/i18n'

const FEET_TO_METERS = 0.3048

export function ParameterConsole() {
  const {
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
      <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
        <PipeSelector />
        <ScheduleSelector />
        <LengthSelector />
        <QuantitySelector
          action={
            <button
              type="button"
              onClick={handleReset}
              aria-label={t.controls.resetAria}
              className="inline-flex touch-manipulation items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t.controls.reset}</span>
            </button>
          }
        />
      </div>
    </section>
  )
}
