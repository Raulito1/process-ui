import { AlertTriangle, Layers, Loader2, XCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface Stats {
  total: number
  running: number
  attention: number
  errors: number
}

interface StatCardProps {
  label: string
  value: number
  icon: React.ReactNode
  color: string
}

function StatCard({ label, value, icon, color }: StatCardProps) {
  return (
    <Card className="flex-1">
      <CardContent className="py-3 px-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-muted-foreground">{label}</div>
            <div className={cn('mt-0.5 text-2xl font-bold tabular-nums', color)}>
              {value}
            </div>
          </div>
          <div className={cn('rounded-lg p-2', color, 'opacity-20 bg-current')}>
            <div className={cn('opacity-100', color)}>{icon}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function SummaryStats({ stats }: { stats: Stats }) {
  return (
    <div className="flex gap-3">
      <StatCard
        label="Total"
        value={stats.total}
        icon={<Layers className="size-4" />}
        color="text-foreground"
      />
      <StatCard
        label="Running"
        value={stats.running}
        icon={<Loader2 className="size-4" />}
        color="text-blue-400"
      />
      <StatCard
        label="Needs attention"
        value={stats.attention}
        icon={<AlertTriangle className="size-4" />}
        color="text-amber-400"
      />
      <StatCard
        label="Errors"
        value={stats.errors}
        icon={<XCircle className="size-4" />}
        color="text-red-400"
      />
    </div>
  )
}
