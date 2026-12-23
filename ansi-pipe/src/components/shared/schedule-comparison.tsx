'use client'

import { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, TableProperties } from 'lucide-react'
import { usePipeStore } from '@/store'
import { getPipeEntriesForSize } from '@/lib/pipe-data'
import { getTranslations } from '@/lib/i18n'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function ScheduleComparison() {
  const { selectedSize, selectedSchedule, setSchedule, unitSystem, locale } =
    usePipeStore()
  const [collapsed, setCollapsed] = useState(false)
  const t = getTranslations(locale)

  const entries = useMemo(
    () => (selectedSize ? getPipeEntriesForSize(selectedSize) : []),
    [selectedSize]
  )

  if (!selectedSize || entries.length === 0) return null

  return (
    <Card className="overflow-hidden">
      <button
        type="button"
        onClick={() => setCollapsed((v) => !v)}
        aria-expanded={!collapsed}
        className="flex w-full items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-3 text-left transition-colors hover:bg-muted/70 sm:px-5"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <TableProperties className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
              {t.comparison.title}
            </h3>
            <span className="font-data rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
              {entries.length}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t.comparison.subtitle}{' '}
            <span className="font-data font-semibold text-foreground">
              NPS {selectedSize}&quot;
            </span>{' '}
            · {t.comparison.clickHint}
          </p>
        </div>
        <span className="shrink-0 text-muted-foreground">
          {collapsed ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronUp className="h-4 w-4" />
          )}
        </span>
      </button>

      {!collapsed && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-muted/25 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="py-2.5 pl-4 pr-3 font-semibold sm:pl-5">
                  {t.comparison.colSchedule}
                </th>
                <th className="px-3 py-2.5 text-right font-semibold">
                  {t.comparison.colWT}
                </th>
                <th className="px-3 py-2.5 text-right font-semibold">
                  {t.comparison.colID}
                </th>
                <th className="px-3 py-2.5 text-right font-semibold">
                  {t.comparison.colWeight}
                </th>
                <th className="py-2.5 pl-3 pr-4 text-right font-semibold sm:pr-5">
                  {t.comparison.colArea}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {entries.map((entry) => {
                const isActive = entry.schedule === selectedSchedule
                return (
                  <tr
                    key={entry.schedule}
                    onClick={() => setSchedule(entry.schedule)}
                    role="button"
                    tabIndex={0}
                    aria-selected={isActive}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setSchedule(entry.schedule)
                      }
                    }}
                    className={cn(
                      'cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary',
                      isActive
                        ? 'bg-primary/[0.08] dark:bg-primary/15'
                        : 'hover:bg-muted/50'
                    )}
                  >
                    <td className="py-2.5 pl-4 pr-3 sm:pl-5">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'h-4 w-1 rounded-full transition-colors',
                            isActive ? 'bg-primary' : 'bg-transparent'
                          )}
                          aria-hidden="true"
                        />
                        <span
                          className={cn(
                            'font-data text-xs font-bold',
                            isActive ? 'text-primary' : 'text-foreground'
                          )}
                        >
                          {entry.schedule}
                        </span>
                      </div>
                    </td>

                    <td className="font-data whitespace-nowrap px-3 py-2.5 text-right text-xs">
                      {unitSystem === 'metric' ? (
                        <span
                          className={cn(
                            'font-bold',
                            isActive ? 'text-primary' : 'text-foreground'
                          )}
                        >
                          {entry.wallThickness.mm} mm
                        </span>
                      ) : unitSystem === 'imperial' ? (
                        <span
                          className={cn(
                            'font-bold',
                            isActive ? 'text-primary' : 'text-foreground'
                          )}
                        >
                          {entry.wallThickness.inch}&quot;
                        </span>
                      ) : (
                        <div>
                          <span
                            className={cn(
                              'font-bold',
                              isActive ? 'text-primary' : 'text-foreground'
                            )}
                          >
                            {entry.wallThickness.inch}&quot;
                          </span>
                          <span className="ml-1.5 text-[11px] font-medium text-muted-foreground">
                            {entry.wallThickness.mm} mm
                          </span>
                        </div>
                      )}
                    </td>

                    <td className="font-data whitespace-nowrap px-3 py-2.5 text-right text-xs">
                      {unitSystem === 'metric' ? (
                        <span className="text-foreground">
                          {entry.insideDiameter.mm} mm
                        </span>
                      ) : unitSystem === 'imperial' ? (
                        <span className="text-foreground">
                          {entry.insideDiameter.inch}&quot;
                        </span>
                      ) : (
                        <div>
                          <span className="text-foreground">
                            {entry.insideDiameter.inch}&quot;
                          </span>
                          <span className="ml-1.5 text-[11px] text-muted-foreground">
                            {entry.insideDiameter.mm} mm
                          </span>
                        </div>
                      )}
                    </td>

                    <td className="font-data whitespace-nowrap px-3 py-2.5 text-right text-xs">
                      {unitSystem === 'metric' ? (
                        <span className="text-foreground">
                          {entry.weight.kgPerM} kg/m
                        </span>
                      ) : unitSystem === 'imperial' ? (
                        <span className="text-foreground">
                          {entry.weight.lbPerFt} lb/ft
                        </span>
                      ) : (
                        <div>
                          <span className="text-foreground">
                            {entry.weight.lbPerFt} lb/ft
                          </span>
                          <span className="ml-1.5 text-[11px] text-muted-foreground">
                            {entry.weight.kgPerM} kg/m
                          </span>
                        </div>
                      )}
                    </td>

                    <td className="font-data whitespace-nowrap py-2.5 pl-3 pr-4 text-right text-xs sm:pr-5">
                      {unitSystem === 'metric' ? (
                        <span className="text-muted-foreground">
                          {entry.flowArea.squareMm} mm²
                        </span>
                      ) : unitSystem === 'imperial' ? (
                        <span className="text-muted-foreground">
                          {entry.flowArea.squareInch} in²
                        </span>
                      ) : (
                        <span className="text-muted-foreground">
                          {entry.flowArea.squareInch} in²
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
