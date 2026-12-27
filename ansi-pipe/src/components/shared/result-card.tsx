'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from 'sonner'
import { usePipeStore } from '@/store'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ExportActions } from './export-actions'
import { PipeCrossSection } from './pipe-cross-section'
import { getTranslations } from '@/lib/i18n'
import { getApproxDN } from '@/lib/pipe-data'
import { copyText } from '@/lib/export'
import { cn } from '@/lib/utils'

interface SpecRow {
  id: string
  label: string
  imperial: string
  metric: string
}

export function ResultCard() {
  const { result, calculations, unitSystem, locale } = usePipeStore()
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const t = getTranslations(locale)

  if (!result || !calculations) return null

  const wtRow: SpecRow = {
    id: 'wt',
    label: t.datasheet.wallThickness,
    imperial: `${result.wallThickness.inch} in`,
    metric: `${result.wallThickness.mm} mm`,
  }

  const rows: SpecRow[] = [
    {
      id: 'od',
      label: t.datasheet.outsideDiameter,
      imperial: `${result.outsideDiameter.inch} in`,
      metric: `${result.outsideDiameter.mm} mm`,
    },
    {
      id: 'id',
      label: t.datasheet.insideDiameter,
      imperial: `${calculations.insideDiameter.inch} in`,
      metric: `${calculations.insideDiameter.mm} mm`,
    },
    {
      id: 'area',
      label: t.datasheet.flowArea,
      imperial: `${calculations.flowArea.squareInch} in²`,
      metric: `${calculations.flowArea.squareMm} mm²`,
    },
    {
      id: 'weight',
      label: t.datasheet.weightPerLength,
      imperial: `${result.weight.lbPerFt} lb/ft`,
      metric: `${result.weight.kgPerM} kg/m`,
    },
    {
      id: 'volume',
      label: t.datasheet.volumePerLength,
      imperial: `${calculations.volumePerFoot.cubicInch} in³/ft`,
      metric: `${calculations.volumePerFoot.litersPerM} L/m`,
    },
  ]

  async function copyRow(row: SpecRow) {
    const text =
      unitSystem === 'imperial'
        ? row.imperial
        : unitSystem === 'metric'
          ? row.metric
          : `${row.imperial} (${row.metric})`
    try {
      await copyText(text)
      setCopiedId(row.id)
      toast.success(`${row.label}: ${text}`)
      setTimeout(() => {
        setCopiedId((prev) => (prev === row.id ? null : prev))
      }, 1500)
    } catch {
      toast.error(t.actions.toastCopyError)
    }
  }

  const showImperial = unitSystem !== 'metric'
  const showMetric = unitSystem !== 'imperial'

  return (
    <Card className="overflow-hidden">
      <div id="pipe-result-card">
        {/* Clean single-line datasheet header */}
        <div className="flex flex-col gap-3 border-b border-border bg-muted/35 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-data text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              NPS {result.pipeSize}&quot;
            </h2>
            <Badge variant="default">SCH {result.schedule}</Badge>
            <Badge variant="secondary">DN {getApproxDN(result.pipeSize)}</Badge>
          </div>

          <ExportActions compact />
        </div>

        {/* Hero Schedule Value (Wall Thickness) spotlight */}
        <div className="border-b border-primary/25 border-l-4 border-l-primary bg-primary/[0.06] px-4 py-4 dark:bg-primary/[0.14] sm:px-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
                  SCH {result.schedule} · {t.datasheet.scheduleValueHero}
                </span>
              </div>

              <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                {showImperial && (
                  <span className="font-data text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                    {result.wallThickness.inch}
                    <span className="ml-1 text-lg font-bold text-primary sm:text-xl">
                      in
                    </span>
                  </span>
                )}
                {showImperial && showMetric && (
                  <span
                    className="font-data text-lg font-light text-muted-foreground/60"
                    aria-hidden="true"
                  >
                    /
                  </span>
                )}
                {showMetric && (
                  <span
                    className={cn(
                      'font-data font-extrabold tracking-tight',
                      showImperial
                        ? 'text-2xl text-primary sm:text-3xl'
                        : 'text-3xl text-foreground sm:text-4xl'
                    )}
                  >
                    {result.wallThickness.mm}
                    <span className="ml-1 text-base font-bold opacity-85 sm:text-lg">
                      mm
                    </span>
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => copyRow(wtRow)}
              className="inline-flex h-9 shrink-0 touch-manipulation items-center justify-center gap-1.5 self-start rounded-md border border-primary/30 bg-card px-3 font-mono text-xs font-semibold text-primary shadow-xs transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:self-center"
            >
              {copiedId === 'wt' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>{t.datasheet.copiedValue}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t.datasheet.copyValue}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Datasheet body: 5-row specs table + clean scaled cross-section */}
        <div className="grid md:grid-cols-12">
          <div className="min-w-0 md:col-span-7">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/25 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    <th className="py-2.5 pl-4 pr-2 font-semibold sm:pl-5">
                      {t.datasheet.colParameter}
                    </th>
                    {showImperial && (
                      <th className="px-2 py-2.5 text-right font-semibold">
                        {t.datasheet.colImperial}
                      </th>
                    )}
                    {showMetric && (
                      <th className="px-2 py-2.5 text-right font-semibold">
                        {t.datasheet.colMetric}
                      </th>
                    )}
                    <th className="w-9 py-2.5 pr-3 sm:pr-4">
                      <span className="sr-only">{t.datasheet.copyValue}</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((row) => {
                    const isCopied = copiedId === row.id
                    return (
                      <tr
                        key={row.id}
                        className="group transition-colors hover:bg-muted/40"
                      >
                        <td className="py-3 pl-4 pr-2 text-xs font-medium text-foreground sm:pl-5 sm:text-[13px]">
                          {row.label}
                        </td>
                        {showImperial && (
                          <td className="font-data whitespace-nowrap px-2 py-3 text-right text-xs font-semibold text-foreground sm:text-[13px]">
                            {row.imperial}
                          </td>
                        )}
                        {showMetric && (
                          <td className="font-data whitespace-nowrap px-2 py-3 text-right text-xs text-muted-foreground sm:text-[13px]">
                            {row.metric}
                          </td>
                        )}
                        <td className="py-2 pr-3 text-right sm:pr-4">
                          <button
                            type="button"
                            onClick={() => copyRow(row)}
                            aria-label={`${t.datasheet.copyValue}: ${row.label}`}
                            title={t.datasheet.copyValue}
                            className="inline-flex h-7 w-7 touch-manipulation items-center justify-center rounded text-muted-foreground opacity-40 transition-opacity hover:bg-muted hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:opacity-0"
                          >
                            {isCopied ? (
                              <Check className="h-3.5 w-3.5 text-primary" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="min-w-0 border-t border-border md:col-span-5 md:border-l md:border-t-0">
            <PipeCrossSection
              pipe={result}
              insideDiameter={calculations.insideDiameter}
              unitSystem={unitSystem}
              locale={locale}
            />
          </div>
        </div>
      </div>
    </Card>
  )
}
