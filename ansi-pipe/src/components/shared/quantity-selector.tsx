'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Minus, Plus } from 'lucide-react'
import { usePipeStore } from '@/store'
import { cn } from '@/lib/utils'
import { sanitizeQuantityInput, parseQuantity } from '@/lib/validation'
import { getTranslations } from '@/lib/i18n'

export function QuantitySelector({ action }: { action?: ReactNode }) {
  const { quantity, setQuantity, locale } = usePipeStore()
  const t = getTranslations(locale)

  const [quantityInput, setQuantityInput] = useState<string>(() =>
    String(quantity ?? 1)
  )
  const [error, setError] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isFocusedRef = useRef(false)

  useEffect(() => {
    if (isFocusedRef.current) return
    setQuantityInput(String(quantity))
  }, [quantity])

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  function handleChange(value: string) {
    const sanitized = sanitizeQuantityInput(value)
    setQuantityInput(sanitized)
    setError(null)

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      const parsed = parseQuantity(sanitized)
      if (parsed !== null) {
        setQuantity(parsed)
      }
    }, 200)
  }

  function handleBlur() {
    isFocusedRef.current = false

    if (debounceRef.current) clearTimeout(debounceRef.current)

    const trimmed = quantityInput.trim()
    const parsed = parseQuantity(trimmed)
    if (parsed === null) {
      setError(t.controls.quantityError)
      setQuantityInput(String(quantity))
      return
    }
    setQuantityInput(String(parsed))
    setQuantity(parsed)
  }

  function step(delta: number) {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setError(null)
    const next = Math.max(1, quantity + delta)
    setQuantity(next)
    setQuantityInput(String(next))
  }

  return (
    <div className="space-y-1.5">
      <div className="flex h-5 items-center justify-between gap-2">
        <label
          htmlFor="quantity"
          className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
        >
          {t.controls.quantity}
        </label>
        {action}
      </div>
      <div className="flex h-11 items-stretch overflow-hidden rounded-md border border-border bg-background transition-colors focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-1 hover:border-primary/50">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={quantity <= 1}
          aria-label={t.controls.decreaseQty}
          className="flex w-10 shrink-0 touch-manipulation items-center justify-center border-r border-border bg-muted/50 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>

        <div className="relative flex-1">
          <input
            id="quantity"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={quantityInput}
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
            placeholder="1"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'quantity-error' : undefined}
            className={cn(
              'font-data h-full w-full appearance-none bg-transparent pl-3 pr-10 text-center text-sm font-semibold text-foreground focus:outline-none',
              'placeholder:text-muted-foreground'
            )}
          />
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] font-medium text-muted-foreground">
            {t.controls.quantityUnit}
          </span>
        </div>

        <button
          type="button"
          onClick={() => step(1)}
          aria-label={t.controls.increaseQty}
          className="flex w-10 shrink-0 touch-manipulation items-center justify-center border-l border-border bg-muted/50 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      {error && (
        <p id="quantity-error" role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
