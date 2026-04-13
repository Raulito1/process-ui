import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Loader2,
  MessageSquare,
  RotateCcw,
  Square,
  XCircle,
  Zap,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { InstanceStatus, Phase, RooInstance } from '../../types'

// ─── helpers ──────────────────────────────────────────────────────────────────

function fmtElapsed(from: Date): string {
  const secs = Math.floor((Date.now() - from.getTime()) / 1000)
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}

function fmtTime(d: Date): string {
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

// ─── status helpers ────────────────────────────────────────────────────────────

const STATUS_DOT: Record<InstanceStatus, string> = {
  running: 'bg-blue-400 pulse-dot',
  attention: 'bg-amber-400',
  error: 'bg-red-400',
  hung: 'bg-orange-400',
  ready: 'bg-green-400',
  idle: 'bg-muted-foreground',
}

const STATUS_ACCENT: Record<InstanceStatus, string> = {
  running: 'border-l-blue-500/60',
  attention: 'border-l-amber-500/70',
  error: 'border-l-red-500/70',
  hung: 'border-l-orange-500/70',
  ready: 'border-l-green-500/70',
  idle: 'border-l-transparent',
}

const STATUS_BADGE_VARIANT: Record<InstanceStatus, 'running' | 'attention' | 'error' | 'hung' | 'ready' | 'idle'> = {
  running: 'running',
  attention: 'attention',
  error: 'error',
  hung: 'hung',
  ready: 'ready',
  idle: 'idle',
}

const STATUS_ICONS: Record<InstanceStatus, React.ReactNode> = {
  running: <Loader2 className="size-3 animate-spin" />,
  attention: <MessageSquare className="size-3" />,
  error: <XCircle className="size-3" />,
  hung: <Clock className="size-3" />,
  ready: <CheckCircle2 className="size-3" />,
  idle: <Zap className="size-3" />,
}

// ─── phase pill ────────────────────────────────────────────────────────────────

const PHASES: Phase[] = ['research', 'plan', 'implement']
const PHASE_LABELS: Record<Phase, string> = {
  research: 'Research',
  plan: 'Plan',
  implement: 'Implement',
}

type PhaseState = 'done' | 'active' | 'pending' | 'error'

function getPhaseState(
  phase: Phase,
  currentPhase: Phase,
  status: InstanceStatus
): PhaseState {
  const order: Phase[] = ['research', 'plan', 'implement']
  const current = order.indexOf(currentPhase)
  const index = order.indexOf(phase)
  if (index < current) return 'done'
  if (index === current) {
    if (status === 'error') return 'error'
    return 'active'
  }
  return 'pending'
}

function PhasePill({ phase, state }: { phase: Phase; state: PhaseState }) {
  const variants: Record<PhaseState, string> = {
    done: 'bg-green-500 text-white border-transparent',
    active: 'bg-blue-500 text-white border-transparent',
    pending: 'bg-muted text-muted-foreground border-border',
    error: 'bg-red-500 text-white border-transparent',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium',
        variants[state]
      )}
    >
      {PHASE_LABELS[phase]}
    </span>
  )
}

// ─── Instance Card ─────────────────────────────────────────────────────────────

interface InstanceCardProps {
  instance: RooInstance
  onSelect: () => void
  onRestart: () => void
  onStop: () => void
  onReply: () => void
}

export function InstanceCard({
  instance,
  onSelect,
  onRestart,
  onStop,
  onReply,
}: InstanceCardProps) {
  const [, tick] = useState(0)
  useEffect(() => {
    if (instance.status === 'hung' || instance.status === 'running') {
      const id = setInterval(() => tick((n) => n + 1), 1000)
      return () => clearInterval(id)
    }
  }, [instance.status])

  const { status, phase } = instance

  return (
    <Card
      className={cn(
        'cursor-pointer border-l-4 transition-all hover:ring-ring/30',
        STATUS_ACCENT[status]
      )}
      onClick={onSelect}
    >
      <CardContent className="py-3">
        {/* Header row */}
        <div className="flex items-start gap-3">
          {/* Status dot */}
          <div className="mt-0.5 flex shrink-0 items-center gap-2">
            <span
              className={cn('size-2.5 rounded-full', STATUS_DOT[status])}
            />
          </div>

          {/* Main info */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-sm">{instance.label}</span>
              <span className="truncate text-xs text-muted-foreground max-w-[180px]">
                {instance.task}
              </span>
              <Badge variant={STATUS_BADGE_VARIANT[status]} className="ml-auto shrink-0 gap-1">
                {STATUS_ICONS[status]}
                {status}
              </Badge>
            </div>

            {/* Phase pills */}
            <div className="mt-2 flex items-center gap-1.5 flex-wrap">
              {PHASES.map((p, i) => (
                <div key={p} className="flex items-center gap-1.5">
                  <PhasePill
                    phase={p}
                    state={getPhaseState(p, phase, status)}
                  />
                  {i < PHASES.length - 1 && (
                    <ChevronRight className="size-3 text-muted-foreground" />
                  )}
                </div>
              ))}
            </div>

            {/* Hung badge */}
            {status === 'hung' && instance.stuckSince && (
              <Badge variant="hung" className="mt-2">
                <AlertTriangle className="size-3" />
                Hung {fmtElapsed(instance.stuckSince)}
              </Badge>
            )}

            {/* Attention badge */}
            {status === 'attention' && (
              <Badge variant="attention" className="mt-2">
                <MessageSquare className="size-3" />
                Reply needed
              </Badge>
            )}

            {/* Last log */}
            <div
              className={cn(
                'mt-2 rounded-md bg-muted px-2 py-1.5 font-mono text-xs',
                status === 'attention' && 'bg-amber-500/10 text-amber-300',
                status === 'error' && 'text-red-400'
              )}
            >
              <span className="mr-2 text-muted-foreground">
                {fmtTime(instance.lastLogTime)}
              </span>
              <span className="break-all">{instance.lastLog}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div
            className="flex shrink-0 flex-col gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            {status === 'attention' && (
              <Button
                size="icon-sm"
                variant="outline"
                onClick={onReply}
                title="Reply"
              >
                <MessageSquare className="size-3.5" />
              </Button>
            )}
            {(status === 'error' || status === 'hung') && (
              <Button
                size="icon-sm"
                variant="outline"
                onClick={onRestart}
                title="Restart"
              >
                <RotateCcw className="size-3.5" />
              </Button>
            )}
            {status !== 'idle' && status !== 'ready' && (
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={onStop}
                title="Stop"
              >
                <Square className="size-3.5" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
