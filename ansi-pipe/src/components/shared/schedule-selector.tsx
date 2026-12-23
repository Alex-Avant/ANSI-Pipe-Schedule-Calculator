'use client'

import { useMemo } from 'react'
import { usePipeStore } from '@/store'
import { Select, type SelectOption } from '@/components/ui/select'
import { getPipeEntriesForSize } from '@/lib/pipe-data'
import { getTranslations } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function ScheduleSelector() {
  const {
    availableSchedules,
    selectedSize,
    selectedSchedule,
    setSchedule,
    locale,
  } = usePipeStore()
  const t = getTranslations(locale)

  const orderedEntries = useMemo(
    () => (selectedSize ? getPipeEntriesForSize(selectedSize) : []),
    [selectedSize]
  )

  const options: SelectOption[] = orderedEntries.map((entry) => ({
    label: `SCH ${entry.schedule} (${entry.wallThickness.inch}" / ${entry.wallThickness.mm} mm)`,
    value: entry.schedule,
  }))

  return (
    <div className="space-y-1.5">
      <label
        htmlFor="schedule-select"
        className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
      >
        {t.controls.schedule}
      </label>
      <Select
        id="schedule-select"
        options={options}
        placeholder={
          selectedSize
            ? availableSchedules.length > 0
              ? t.controls.schedulePlaceholder
              : t.controls.schedulePlaceholderNone
            : t.controls.schedulePlaceholderNoSize
        }
        value={selectedSchedule || ''}
        onChange={(value) => setSchedule(value)}
        disabled={!selectedSize || availableSchedules.length === 0}
      />
    </div>
  )
}

export function ScheduleChips() {
  const { selectedSize, selectedSchedule, setSchedule, locale } = usePipeStore()
  const t = getTranslations(locale)

  const orderedEntries = useMemo(
    () => (selectedSize ? getPipeEntriesForSize(selectedSize) : []),
    [selectedSize]
  )

  if (!selectedSize || orderedEntries.length === 0) return null

  return (
    <div className="border-t border-border bg-muted/40 px-4 py-3 sm:px-5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {t.controls.availableSchedules}:
        </span>
        {orderedEntries.map((entry) => {
          const isActive = entry.schedule === selectedSchedule
          return (
            <button
              key={entry.schedule}
              type="button"
              onClick={() => setSchedule(entry.schedule)}
              aria-pressed={isActive}
              className={cn(
                'font-data touch-manipulation rounded border px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                isActive
                  ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                  : 'border-border bg-card text-foreground hover:border-primary/50 hover:bg-muted'
              )}
            >
              {entry.schedule}
            </button>
          )
        })}
      </div>
    </div>
  )
}
