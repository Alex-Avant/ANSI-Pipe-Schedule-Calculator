'use client'

import { usePipeStore } from '@/store'
import { Droplets, Hash, Layers, Ruler, Weight } from 'lucide-react'
import { getTranslations } from '@/lib/i18n'
import type { UnitSystem } from '@/types'

const FEET_TO_METERS = 0.3048

function formatNumber(value: number, maxFractionDigits = 2): string {
  if (!isFinite(value)) return '0'
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: maxFractionDigits,
  }).format(value)
}

interface TotalMetricCardProps {
  icon: React.ElementType
  label: string
  imperial: string
  metric: string
  unitSystem: UnitSystem
}

function TotalMetricCard({
  icon: Icon,
  label,
  imperial,
  metric,
  unitSystem,
}: TotalMetricCardProps) {
  const primary = unitSystem === 'metric' ? metric : imperial
  const secondary = unitSystem === 'dual' ? metric : null

  return (
    <div className="min-w-0 rounded-md border border-totals-foreground/15 bg-totals-foreground/10 px-3 py-2.5 sm:px-3.5 sm:py-3">
      <div className="flex items-center gap-1.5 text-totals-foreground/80">
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <p className="font-mono text-[10px] font-semibold leading-tight uppercase tracking-wider">
          {label}
        </p>
      </div>
      <p className="font-data mt-1.5 break-words text-base font-bold leading-tight text-totals-foreground sm:text-xl">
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
      className="overflow-hidden rounded-lg bg-totals p-4 text-totals-foreground shadow-xs sm:p-5"
      role="region"
      aria-label={t.totals.regionAria}
      aria-live="polite"
    >
      <div className="mb-3.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-totals-foreground/90" aria-hidden="true" />
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider">
            {t.totals.title}
          </h3>
        </div>
        <p className="font-data text-xs text-totals-foreground/85">
          {formatNumber(totals.quantity)}{' '}
          {totals.quantity === 1
            ? t.totals.summarySingle
            : t.totals.summaryPlural}{' '}
          × {eachDisplay} {t.totals.each} ={' '}
          <span className="font-semibold text-totals-foreground">
            {overallDisplay}
          </span>{' '}
          {t.totals.overall}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <TotalMetricCard
          icon={Ruler}
          label={t.totals.totalLength}
          imperial={`${formatNumber(overallFeet)} ft`}
          metric={`${formatNumber(overallMeters)} m`}
          unitSystem={unitSystem}
        />
        <TotalMetricCard
          icon={Weight}
          label={t.totals.totalWeight}
          imperial={`${formatNumber(totals.weight.lb)} lb`}
          metric={`${formatNumber(totals.weight.kg)} kg`}
          unitSystem={unitSystem}
        />
        <TotalMetricCard
          icon={Droplets}
          label={t.totals.totalVolume}
          imperial={`${formatNumber(totals.volume.cubicInch, 2)} in³`}
          metric={`${formatNumber(totals.volume.liters, 2)} L`}
          unitSystem={unitSystem}
        />
        <TotalMetricCard
          icon={Hash}
          label={t.totals.totalFlowArea}
          imperial={`${formatNumber(totals.flowArea.squareInch, 3)} in²`}
          metric={`${formatNumber(totals.flowArea.squareMm, 1)} mm²`}
          unitSystem={unitSystem}
        />
      </div>
    </section>
  )
}
