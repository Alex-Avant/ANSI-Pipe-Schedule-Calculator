'use client'

import { useMemo } from 'react'
import { usePipeStore } from '@/store'
import { Select, type SelectOption } from '@/components/ui/select'
import { getPipeEntriesForSize } from '@/lib/pipe-data'
import { getTranslations } from '@/lib/i18n'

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
    label: `${t.datasheet.scheduleLabel} ${entry.schedule}`,
    value: entry.schedule,
  }))

  return (
    <div className="space-y-1.5">
      <div className="flex h-5 items-center">
        <label
          htmlFor="schedule-select"
          className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
        >
          {t.controls.schedule}
        </label>
      </div>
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
