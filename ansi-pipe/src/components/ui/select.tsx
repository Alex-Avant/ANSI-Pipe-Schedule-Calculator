'use client'

import { useCallback, useRef, type ChangeEvent } from 'react'
import { cn } from '@/lib/utils'
import { ChevronDown } from 'lucide-react'

export interface SelectOption {
  label: string
  value: string
}

interface SelectProps {
  id?: string
  options: SelectOption[]
  placeholder?: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  className?: string
}

export function Select({
  id,
  options,
  placeholder = 'Select...',
  value,
  onChange,
  disabled = false,
  className,
}: SelectProps) {
  const selectRef = useRef<HTMLSelectElement>(null)

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLSelectElement>) => {
      onChange(e.target.value)
    },
    [onChange]
  )

  return (
    <div className="relative">
      <select
        id={id}
        ref={selectRef}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        className={cn(
          'font-data flex h-11 w-full appearance-none rounded-md border border-border bg-background pl-3.5 pr-9 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
      >
        <option value="" disabled className="bg-card text-muted-foreground">
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-card text-foreground">
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
}
