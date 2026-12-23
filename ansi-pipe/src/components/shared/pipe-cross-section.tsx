'use client'

import { useId } from 'react'
import type { Dimension, Locale, PipeEntry, UnitSystem } from '@/types'
import { getTranslations } from '@/lib/i18n'
import { getApproxDN } from '@/lib/pipe-data'

interface PipeCrossSectionProps {
  pipe: PipeEntry
  insideDiameter: Dimension
  unitSystem: UnitSystem
  locale: Locale
}

function formatDim(dim: Dimension, unitSystem: UnitSystem): string {
  if (unitSystem === 'metric') return `${dim.mm} mm`
  return `${dim.inch}"`
}

function formatSecondaryDim(dim: Dimension, unitSystem: UnitSystem): string | null {
  if (unitSystem !== 'dual') return null
  return `${dim.mm} mm`
}

export function PipeCrossSection({
  pipe,
  insideDiameter,
  unitSystem,
  locale,
}: PipeCrossSectionProps) {
  const t = getTranslations(locale)
  const hatchId = useId()

  const cx = 132
  const cy = 118
  const outerR = 68

  const ratio =
    pipe.outsideDiameter.inch > 0
      ? insideDiameter.inch / pipe.outsideDiameter.inch
      : 0.85

  // Keep true visual proportion while ensuring thin schedules stay legible
  const innerR = Math.max(10, Math.min(outerR - 3, outerR * ratio))
  const wallPct =
    pipe.outsideDiameter.inch > 0
      ? ((pipe.wallThickness.inch / pipe.outsideDiameter.inch) * 100).toFixed(1)
      : '0.0'

  const odPrimary = formatDim(pipe.outsideDiameter, unitSystem)
  const odSecondary = formatSecondaryDim(pipe.outsideDiameter, unitSystem)
  const idPrimary = formatDim(insideDiameter, unitSystem)
  const idSecondary = formatSecondaryDim(insideDiameter, unitSystem)
  const wtPrimary = formatDim(pipe.wallThickness, unitSystem)
  const wtSecondary = formatSecondaryDim(pipe.wallThickness, unitSystem)

  const odDimY = 26
  const idDimY = 210
  const wtMidX = cx + (innerR + outerR) / 2

  return (
    <div className="flex h-full flex-col justify-between bg-muted/30 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {t.diagram.title}
        </span>
        <span className="font-data rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold text-foreground">
          SCH {pipe.schedule}
        </span>
      </div>

      <div className="my-2 flex items-center justify-center">
        <svg
          viewBox="0 0 304 238"
          role="img"
          aria-label={`${t.diagram.ariaLabel}: NPS ${pipe.pipeSize}", Schedule ${pipe.schedule}, OD ${odPrimary}, ID ${idPrimary}, WT ${wtPrimary}`}
          className="h-auto w-full max-w-[304px] select-none"
        >
          <defs>
            <pattern
              id={hatchId}
              width="6"
              height="6"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                stroke="var(--primary)"
                strokeOpacity="0.28"
                strokeWidth="1.5"
              />
            </pattern>
          </defs>

          {/* Centerlines */}
          <line
            x1={cx - outerR - 14}
            y1={cy}
            x2={cx + outerR + 14}
            y2={cy}
            stroke="currentColor"
            strokeOpacity="0.16"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          <line
            x1={cx}
            y1={cy - outerR - 14}
            x2={cx}
            y2={cy + outerR + 14}
            stroke="currentColor"
            strokeOpacity="0.16"
            strokeWidth="1"
            strokeDasharray="4 3"
          />

          {/* Outer pipe circle (steel wall fill + hatch) */}
          <circle
            cx={cx}
            cy={cy}
            r={outerR}
            fill="var(--primary)"
            fillOpacity="0.12"
            stroke="var(--primary)"
            strokeWidth="2"
          />
          <circle cx={cx} cy={cy} r={outerR} fill={`url(#${hatchId})`} />

          {/* Inner bore circle (cutout) */}
          <circle
            cx={cx}
            cy={cy}
            r={innerR}
            fill="var(--card)"
            stroke="var(--accent)"
            strokeWidth="1.75"
            className="transition-[r] duration-200 ease-out"
          />

          {/* Center datum cross */}
          <circle cx={cx} cy={cy} r="2" fill="var(--muted-foreground)" opacity="0.6" />

          {/* OD witness lines & top dimension bar */}
          <line
            x1={cx - outerR}
            y1={cy - 4}
            x2={cx - outerR}
            y2={odDimY - 4}
            stroke="var(--primary)"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <line
            x1={cx + outerR}
            y1={cy - 4}
            x2={cx + outerR}
            y2={odDimY - 4}
            stroke="var(--primary)"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <line
            x1={cx - outerR + 3}
            y1={odDimY}
            x2={cx + outerR - 3}
            y2={odDimY}
            stroke="var(--primary)"
            strokeWidth="1.25"
          />
          {/* OD arrowheads */}
          <polygon
            points={`${cx - outerR},${odDimY} ${cx - outerR + 6},${odDimY - 2.8} ${cx - outerR + 6},${odDimY + 2.8}`}
            fill="var(--primary)"
          />
          <polygon
            points={`${cx + outerR},${odDimY} ${cx + outerR - 6},${odDimY - 2.8} ${cx + outerR - 6},${odDimY + 2.8}`}
            fill="var(--primary)"
          />
          {/* OD Label pill */}
          <rect
            x={cx - 46}
            y={odDimY - 19}
            width="92"
            height="16"
            rx="3"
            fill="var(--card)"
            stroke="var(--border)"
            strokeWidth="1"
          />
          <text
            x={cx}
            y={odDimY - 8}
            textAnchor="middle"
            className="fill-primary font-mono text-[10px] font-semibold"
          >
            {t.diagram.odLabel} {odPrimary}
          </text>
          {odSecondary && (
            <text
              x={cx}
              y={odDimY + 12}
              textAnchor="middle"
              className="fill-muted-foreground font-mono text-[9px]"
            >
              ({odSecondary})
            </text>
          )}

          {/* ID witness lines & bottom dimension bar */}
          <line
            x1={cx - innerR}
            y1={cy + 4}
            x2={cx - innerR}
            y2={idDimY + 4}
            stroke="var(--accent)"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <line
            x1={cx + innerR}
            y1={cy + 4}
            x2={cx + innerR}
            y2={idDimY + 4}
            stroke="var(--accent)"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <line
            x1={cx - innerR + 3}
            y1={idDimY}
            x2={cx + innerR - 3}
            y2={idDimY}
            stroke="var(--accent)"
            strokeWidth="1.25"
          />
          {/* ID arrowheads */}
          <polygon
            points={`${cx - innerR},${idDimY} ${cx - innerR + 5.5},${idDimY - 2.6} ${cx - innerR + 5.5},${idDimY + 2.6}`}
            fill="var(--accent)"
          />
          <polygon
            points={`${cx + innerR},${idDimY} ${cx + innerR - 5.5},${idDimY - 2.6} ${cx + innerR - 5.5},${idDimY + 2.6}`}
            fill="var(--accent)"
          />
          {/* ID Label */}
          <rect
            x={cx - 46}
            y={idDimY + 6}
            width="92"
            height="16"
            rx="3"
            fill="var(--card)"
            stroke="var(--border)"
            strokeWidth="1"
          />
          <text
            x={cx}
            y={idDimY + 17}
            textAnchor="middle"
            className="fill-foreground font-mono text-[10px] font-semibold"
          >
            {t.diagram.idLabel} {idPrimary}
          </text>
          {idSecondary && (
            <text
              x={cx}
              y={idDimY - 6}
              textAnchor="middle"
              className="fill-muted-foreground font-mono text-[9px]"
            >
              ({idSecondary})
            </text>
          )}

          {/* WT callout on right side (emphasized primary schedule readout) */}
          <line
            x1={wtMidX}
            y1={cy}
            x2={cx + outerR + 14}
            y2={cy - 18}
            stroke="var(--primary)"
            strokeWidth="1.75"
          />
          <circle cx={wtMidX} cy={cy} r="3" fill="var(--primary)" />
          <rect
            x={cx + outerR + 12}
            y={cy - 34}
            width="86"
            height="20"
            rx="4"
            fill="var(--primary)"
          />
          <text
            x={cx + outerR + 55}
            y={cy - 20.5}
            textAnchor="middle"
            className="fill-primary-foreground font-mono text-[10px] font-bold"
          >
            {t.diagram.wtLabel} {wtPrimary}
          </text>
          {wtSecondary && (
            <text
              x={cx + outerR + 55}
              y={cy - 2}
              textAnchor="middle"
              className="fill-primary font-mono text-[9.5px] font-semibold"
            >
              {wtSecondary}
            </text>
          )}
        </svg>
      </div>

      {/* Bottom technical metadata strip */}
      <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
        <div className="rounded border border-border bg-card px-2.5 py-1.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {t.diagram.wallRatio}
          </p>
          <p className="font-data mt-0.5 text-xs font-semibold text-foreground">
            {wallPct}%
          </p>
        </div>
        <div className="rounded border border-border bg-card px-2.5 py-1.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {t.diagram.dnLabel}
          </p>
          <p className="font-data mt-0.5 text-xs font-semibold text-foreground">
            DN {getApproxDN(pipe.pipeSize)}
          </p>
        </div>
      </div>
    </div>
  )
}
