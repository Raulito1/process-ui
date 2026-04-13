import * as React from 'react'
import { cn } from '@/lib/utils'

interface SliderProps {
  value?: number[]
  onValueChange?: (value: number[]) => void
  min?: number
  max?: number
  step?: number
  className?: string
  disabled?: boolean
}

function Slider({
  value = [0],
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  className,
  disabled,
}: SliderProps) {
  const percent = ((value[0] - min) / (max - min)) * 100

  return (
    <div className={cn('relative flex items-center', className)}>
      <div className="relative h-1.5 w-full rounded-full bg-muted">
        <div
          className="absolute left-0 h-full rounded-full bg-primary"
          style={{ width: `${percent}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value[0]}
          disabled={disabled}
          onChange={(e) => onValueChange?.([Number(e.target.value)])}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
        <div
          className="absolute top-1/2 size-4 -translate-y-1/2 rounded-full border-2 border-primary bg-card shadow"
          style={{ left: `calc(${percent}% - 8px)` }}
        />
      </div>
    </div>
  )
}

export { Slider }
