'use client'

import { useId } from 'react'
import { usePipeStore } from '@/store'
import { getTranslations } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  compact?: boolean
  showStandardBadge?: boolean
  hideSubtitleOnMobile?: boolean
}

export function Logo({
  className,
  compact = false,
  showStandardBadge = false,
  hideSubtitleOnMobile = false,
}: LogoProps) {
  const locale = usePipeStore((s) => s.locale)
  const t = getTranslations(locale)
  const gradientId = useId()

  return (
    <span className={cn('inline-flex shrink-0 items-center gap-2.5 sm:gap-3', className)}>
      <span
        className={cn(
          'relative flex shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/[0.07] shadow-xs dark:border-primary/35 dark:bg-primary/15',
          compact ? 'h-9 w-9 p-1' : 'h-9 w-9 p-1 sm:h-11 sm:w-11'
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
        >
          <defs>
            <linearGradient
              id={gradientId}
              x1="56"
              y1="6"
              x2="10"
              y2="58"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="var(--accent)" />
              <stop offset="100%" stopColor="var(--primary)" />
            </linearGradient>
          </defs>

          {/* Outer pipe wall ring with top caliper notch */}
          <path
            d="M35.5 4.25A28 28 0 1 1 28.5 4.25V13.6A19 19 0 1 0 35.5 13.6V4.25Z"
            fill={`url(#${gradientId})`}
          />

          {/* Caliper notch highlight pin */}
          <rect
            x="30.5"
            y="3"
            width="3"
            height="9"
            rx="1"
            fill="var(--accent)"
          />

          {/* Inner bore guide circle */}
          <circle
            cx="32"
            cy="32"
            r="15.5"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1.25"
            strokeDasharray="3 3"
          />

          {/* Cardinal engineering caliper ticks */}
          <line x1="32" y1="15.5" x2="32" y2="21.5" stroke="var(--primary)" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="32" y1="42.5" x2="32" y2="48.5" stroke="var(--primary)" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="15.5" y1="32" x2="21.5" y2="32" stroke="var(--primary)" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="42.5" y1="32" x2="48.5" y2="32" stroke="var(--primary)" strokeWidth="2.4" strokeLinecap="round" />

          {/* Diagonal precision dial ticks */}
          <line x1="20.4" y1="20.4" x2="23.8" y2="23.8" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="43.6" y1="20.4" x2="40.2" y2="23.8" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="20.4" y1="43.6" x2="23.8" y2="40.2" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="43.6" y1="43.6" x2="40.2" y2="40.2" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.8" strokeLinecap="round" />

          {/* Center bore datum dot */}
          <circle cx="32" cy="32" r="2.2" fill="var(--accent)" />
        </svg>
      </span>

      <span className="min-w-0 leading-none">
        <span className="flex items-center gap-2 whitespace-nowrap">
          <span
            className={cn(
              'font-extrabold tracking-tight text-foreground',
              compact ? 'text-sm' : 'text-base sm:text-lg'
            )}
          >
            ANSI <span className="text-primary">PIPE</span>
          </span>
          {showStandardBadge && (
            <span className="hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-muted-foreground lg:inline-block">
              ASME B36.10M
            </span>
          )}
        </span>
        <span
          className={cn(
            'mt-1 whitespace-nowrap font-mono uppercase tracking-widest text-muted-foreground',
            hideSubtitleOnMobile ? 'hidden sm:block' : 'block',
            compact ? 'text-[9px]' : 'text-[10px] sm:text-[11px]'
          )}
        >
          {t.brand.subtitle}
        </span>
      </span>
    </span>
  )
}
