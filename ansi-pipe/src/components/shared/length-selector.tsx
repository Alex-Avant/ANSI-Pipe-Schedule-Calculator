'use client'

import { useEffect, useRef, useState } from 'react'
import { usePipeStore } from '@/store'
import { getTranslations } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { LengthUnit } from '@/types'

const FEET_TO_METERS = 0.3048

const PRESETS_FT = [10, 20, 21, 40]
const PRESETS_M = [3, 6, 12]

function formatInputValue(feet: number, unit: LengthUnit): string {
  if (!Number.isFinite(feet) || feet === 0) return ''
  const value = unit === 'm' ? feet * FEET_TO_METERS : feet
  return String(+value.toFixed(2))
}

export function LengthSelector() {
  const { totalLength, setTotalLength, lengthUnit, setLengthUnit, locale } =
    usePipeStore()
  const t = getTranslations(locale)

  const [lengthInput, setLengthInput] = useState<string>(() =>
    formatInputValue(totalLength, lengthUnit)
  )
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isFocusedRef = useRef(false)

  useEffect(() => {
    if (isFocusedRef.current) return
    setLengthInput(formatInputValue(totalLength, lengthUnit))
  }, [totalLength, lengthUnit])

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  function toFeet(val: number, unit: LengthUnit): number {
    return unit === 'm' ? +(val / FEET_TO_METERS).toFixed(4) : val
  }

  function handleChange(value: string) {
    const raw = value.replace(/[^0-9.]/g, '')
    const dotIndex = raw.indexOf('.')
    const sanitized =
      dotIndex === -1
        ? raw
        : raw.slice(0, dotIndex + 1) + raw.slice(dotIndex + 1).replace(/\./g, '')

    setLengthInput(sanitized)

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      if (sanitized.trim() === '' || sanitized === '.') {
        setTotalLength(0)
        return
      }
      const parsed = parseFloat(sanitized)
      if (!isNaN(parsed)) {
        setTotalLength(toFeet(Math.max(0, parsed), lengthUnit))
      }
    }, 200)
  }

  function handleBlur() {
    isFocusedRef.current = false
    if (debounceRef.current) clearTimeout(debounceRef.current)

    const trimmed = lengthInput.trim()
    if (trimmed === '' || trimmed === '.') {
      setLengthInput(formatInputValue(totalLength, lengthUnit))
      return
    }
    const parsed = parseFloat(trimmed)
    if (isNaN(parsed)) {
      setLengthInput(formatInputValue(totalLength, lengthUnit))
      return
    }
    const clamped = Math.max(0, parsed)
    setLengthInput(String(+clamped.toFixed(2)))
    setTotalLength(toFeet(clamped, lengthUnit))
  }

  function handlePreset(val: number) {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setLengthInput(String(val))
    setTotalLength(toFeet(val, lengthUnit))
  }

  const presets = lengthUnit === 'm' ? PRESETS_M : PRESETS_FT
  const currentDisplayVal =
    lengthUnit === 'm' ? +(totalLength * FEET_TO_METERS).toFixed(2) : +totalLength.toFixed(2)

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="length"
          className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
        >
          {t.controls.length}
        </label>
        <div
          role="group"
          aria-label={t.controls.lengthUnitAria}
          className="inline-flex rounded border border-border bg-muted p-0.5"
        >
          {(['ft', 'm'] as LengthUnit[]).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setLengthUnit(u)}
              aria-pressed={lengthUnit === u}
              className={cn(
                'touch-manipulation rounded-[3px] px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none transition-colors',
                lengthUnit === u
                  ? 'bg-card text-primary shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <input
          id="length"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={lengthInput}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => {
            isFocusedRef.current = true
          }}
          onBlur={handleBlur}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              ;(e.target as HTMLInputElement).blur()
            }
          }}
          placeholder="0"
          className={cn(
            'font-data flex h-11 w-full appearance-none rounded-md border border-border bg-background py-2 pl-3.5 pr-10 text-sm font-medium text-foreground transition-colors',
            'placeholder:text-muted-foreground hover:border-primary/50',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1'
          )}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs font-semibold text-muted-foreground">
          {lengthUnit}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1 pt-0.5" aria-label={t.controls.presetsLabel}>
        {presets.map((preset) => {
          const isMatch = Math.abs(currentDisplayVal - preset) < 0.05
          return (
            <button
              key={preset}
              type="button"
              onClick={() => handlePreset(preset)}
              className={cn(
                'font-data touch-manipulation rounded border px-1.5 py-0.5 text-[10px] font-medium transition-colors',
                isMatch
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-border bg-muted/50 text-muted-foreground hover:border-primary/40 hover:text-foreground'
              )}
            >
              {preset} {lengthUnit}
            </button>
          )
        })}
      </div>
    </div>
  )
}
