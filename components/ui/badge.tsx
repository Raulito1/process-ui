import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center justify-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground border-transparent',
        secondary: 'bg-secondary text-secondary-foreground border-transparent',
        destructive: 'bg-destructive/15 text-destructive border-destructive/30',
        outline: 'border-border text-foreground bg-transparent',
        ghost: 'border-transparent bg-muted text-muted-foreground',
        // Status variants
        running: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
        attention: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
        error: 'bg-red-500/15 text-red-400 border-red-500/30',
        hung: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
        ready: 'bg-green-500/15 text-green-400 border-green-500/30',
        idle: 'bg-secondary text-secondary-foreground border-transparent',
        // Phase variants
        'phase-done': 'bg-green-500 text-white border-transparent',
        'phase-active': 'bg-blue-500 text-white border-transparent',
        'phase-pending': 'bg-muted text-muted-foreground border-border',
        'phase-error': 'bg-red-500 text-white border-transparent',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
