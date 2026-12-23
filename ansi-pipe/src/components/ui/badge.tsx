import { forwardRef, type HTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider transition-colors',
  {
    variants: {
      variant: {
        default:
          'border-primary/20 bg-primary text-primary-foreground',
        secondary:
          'border-border bg-muted text-foreground',
        destructive:
          'border-red-500/20 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        outline: 'border-border text-muted-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

const Badge = forwardRef<HTMLDivElement, BadgeProps>(({ className, variant, ...props }, ref) => {
  return <div ref={ref} className={cn(badgeVariants({ variant }), className)} {...props} />
})
Badge.displayName = 'Badge'

export { Badge, badgeVariants }
