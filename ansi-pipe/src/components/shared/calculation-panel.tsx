'use client'

import { usePipeStore } from '@/store'
import { Layers } from 'lucide-react'
import { getTranslations } from '@/lib/i18n'
import type { UnitSystem } from '@/types'

const FEET_TO_METERS = 0.3048

function formatNumber(value: number, maxFractionDigits = 2): string {
  if (!isFinite(value)) return '0'
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: maxFractionDigits,
  }).format(value)
}

interface TotalMetricItemProps {
  label: string
  imperial: string
  metric: string
  unitSystem: UnitSystem
}

function TotalMetricItem({
  label,
  imperial,
  metric,
  unitSystem,
}: TotalMetricItemProps) {
  const primary = unitSystem === 'metric' ? metric : imperial
  const secondary = unitSystem === 'dual' ? metric : null

  return (
    <div className="min-w-0 py-1 sm:px-4 sm:first:pl-0 sm:last:pr-0">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-totals-foreground/75">
        {label}
      </p>
      <p className="font-data mt-0.5 break-words text-base font-bold leading-tight text-totals-foreground sm:text-lg">
        {primary}
      </p>
      {secondary && (
        <p className="font-data mt-0.5 break-words text-xs text-totals-foreground/80">
          {secondary}
        </p>
      )}
    </div>
  )
}

export function CalculationPanel() {
  const { result, calculations, totals, unitSystem, lengthUnit, locale } =
    usePipeStore()
  const t = getTranslations(locale)

  if (!result || !calculations || !totals) return null

  const overallFeet = calculations.totalLength * totals.quantity
  const overallMeters = overallFeet * FEET_TO_METERS
  const useMetersInSummary = lengthUnit === 'm' || unitSystem === 'metric'
  const eachDisplay = useMetersInSummary
    ? `${formatNumber(calculations.totalLength * FEET_TO_METERS)} m`
    : `${formatNumber(calculations.totalLength)} ft`

  const overallDisplay = useMetersInSummary
    ? `${formatNumber(overallMeters)} m`
    : `${formatNumber(overallFeet)} ft`

  return (
    <section
      className="overflow-hidden rounded-lg bg-totals px-4 py-3.5 text-totals-foreground shadow-xs sm:px-5 sm:py-4"
      role="region"
      aria-label={t.totals.regionAria}
      aria-live="polite"
    >
      <div className="mb-3 flex flex-col gap-0.5 border-b border-totals-foreground/15 pb-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-totals-foreground/90" aria-hidden="true" />
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider">
            {t.totals.title}
          </h3>
        </div>
        <p className="font-data text-xs text-totals-foreground/85">
          {formatNumber(totals.quantity)}{' '}
          {totals.quantity === 1
            ? t.totals.summarySingle
            : t.totals.summaryPlural}{' '}
          × {eachDisplay} ={' '}
          <span className="font-semibold text-totals-foreground">
            {overallDisplay}
          </span>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-totals-foreground/15">
        <TotalMetricItem
          label={t.totals.totalLength}
          imperial={`${formatNumber(overallFeet)} ft`}
          metric={`${formatNumber(overallMeters)} m`}
          unitSystem={unitSystem}
        />
        <TotalMetricItem
          label={t.totals.totalWeight}
          imperial={`${formatNumber(totals.weight.lb)} lb`}
          metric={`${formatNumber(totals.weight.kg)} kg`}
          unitSystem={unitSystem}
        />
        <TotalMetricItem
          label={t.totals.totalVolume}
          imperial={`${formatNumber(totals.volume.cubicInch, 2)} in³`}
          metric={`${formatNumber(totals.volume.liters, 2)} L`}
          unitSystem={unitSystem}
        />
        <TotalMetricItem
          label={t.totals.totalFlowArea}
          imperial={`${formatNumber(totals.flowArea.squareInch, 3)} in²`}
          metric={`${formatNumber(totals.flowArea.squareMm, 1)} mm²`}
          unitSystem={unitSystem}
        />
      </div>
    </section>
  )
}
