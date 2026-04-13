import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Loader2,
  MessageSquare,
  RotateCcw,
  Square,
  X,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import type { InstanceStatus, Phase, RooInstance } from '../../types'

// ─── helpers ──────────────────────────────────────────────────────────────────

function fmtTime(d: Date): string {
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function fmtElapsed(from: Date, to?: Date): string {
  const toMs = to instanceof Date ? to.getTime() : Date.now()
  const secs = Math.floor((toMs - from.getTime()) / 1000)
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}

// ─── status config ─────────────────────────────────────────────────────────────

const STATUS_BADGE: Record<InstanceStatus, string> = {
  running: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  attention: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  error: 'bg-red-500/15 text-red-400 border-red-500/30',
  hung: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  ready: 'bg-green-500/15 text-green-400 border-green-500/30',
  idle: 'bg-secondary text-secondary-foreground border-transparent',
}

// ─── phase timeline ────────────────────────────────────────────────────────────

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
  if (index === current) return status === 'error' ? 'error' : 'active'
  return 'pending'
}

function PhaseIcon({ state }: { state: PhaseState }) {
  const classes = {
    done: 'bg-green-500 text-white',
    active: 'bg-blue-500 text-white',
    pending: 'bg-muted text-muted-foreground',
    error: 'bg-red-500 text-white',
  }
  return (
    <div
      className={cn(
        'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold',
        classes[state]
      )}
    >
      {state === 'done' ? (
        <CheckCircle2 className="size-3.5" />
      ) : state === 'active' ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : state === 'error' ? (
        <X className="size-3.5" />
      ) : (
        <Clock className="size-3.5" />
      )}
    </div>
  )
}

interface PhaseRowProps {
  phase: Phase
  state: PhaseState
  startTime?: Date
  endTime?: Date
  isLast: boolean
}

function PhaseRow({ phase, state, startTime, endTime, isLast }: PhaseRowProps) {
  const [, tick] = useState(0)
  useEffect(() => {
    if (state === 'active') {
      const id = setInterval(() => tick((n) => n + 1), 1000)
      return () => clearInterval(id)
    }
  }, [state])

  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <PhaseIcon state={state} />
        {!isLast && <div className="mt-1 w-px flex-1 bg-border" />}
      </div>
      <div className={cn('pb-4 pt-0.5', isLast && 'pb-0')}>
        <div className="font-medium text-sm">{PHASE_LABELS[phase]}</div>
        {startTime && (
          <div className="mt-0.5 text-xs text-muted-foreground">
            Started {fmtTime(startTime)}
            {startTime && (state === 'done' || state === 'error') && endTime && (
              <> · {fmtElapsed(startTime, endTime)}</>
            )}
            {state === 'active' && startTime && (
              <> · {fmtElapsed(startTime)} elapsed</>
            )}
          </div>
        )}
        {!startTime && (
          <div className="mt-0.5 text-xs text-muted-foreground">Not started</div>
        )}
      </div>
    </div>
  )
}

// ─── Detail drawer ─────────────────────────────────────────────────────────────

interface InstanceDetailDrawerProps {
  instance: RooInstance | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onRestart: () => void
  onStop: () => void
  onReply: (reply: string) => void
}

export function InstanceDetailDrawer({
  instance,
  open,
  onOpenChange,
  onRestart,
  onStop,
  onReply,
}: InstanceDetailDrawerProps) {
  const [reply, setReply] = useState('')
  const logEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) logEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [instance?.logs, open])

  if (!instance) return null

  const { status, phase } = instance

  const phaseEndTimes: Partial<Record<Phase, Date>> = {
    research: instance.phaseStartTimes.plan,
    plan: instance.phaseStartTimes.implement,
  }

  function handleReply() {
    if (!reply.trim()) return
    onReply(reply.trim())
    setReply('')
  }

  function copyLogs() {
    const text = instance!.logs
      .map((l) => `[${fmtTime(l.timestamp)}] ${l.message}`)
      .join('\n')
    navigator.clipboard.writeText(text).catch(() => {})
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full max-w-xl flex flex-col gap-0 p-0">
        {/* Header */}
        <SheetHeader className="shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <SheetTitle>{instance.label}</SheetTitle>
              <p className="mt-0.5 text-xs text-muted-foreground truncate">
                {instance.task}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium',
                  STATUS_BADGE[status]
                )}
              >
                {status}
              </span>
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={() => onOpenChange(false)}
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>
        </SheetHeader>

        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Attention callout */}
          {status === 'attention' && instance.pendingQuestion && (
            <div className="shrink-0 mx-4 mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
              <div className="flex gap-2">
                <MessageSquare className="mt-0.5 size-4 shrink-0 text-amber-400" />
                <div className="min-w-0">
                  <div className="font-medium text-sm text-amber-300">Waiting for reply</div>
                  <p className="mt-1 text-sm text-amber-200/80">{instance.pendingQuestion}</p>
                  <div className="mt-2 flex gap-2">
                    <Input
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder="Type your reply…"
                      className="flex-1 border-amber-500/40 bg-amber-500/10 text-amber-100 placeholder:text-amber-500/50"
                      onKeyDown={(e) => e.key === 'Enter' && handleReply()}
                    />
                    <Button
                      size="sm"
                      onClick={handleReply}
                      disabled={!reply.trim()}
                      className="bg-amber-500 text-black hover:bg-amber-400"
                    >
                      Send
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Hung callout */}
          {status === 'hung' && instance.stuckSince && (
            <div className="shrink-0 mx-4 mt-4 rounded-lg border border-orange-500/30 bg-orange-500/10 p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="size-4 text-orange-400" />
                  <span className="text-sm text-orange-300">
                    No output for {fmtElapsed(instance.stuckSince)}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onRestart}
                  className="border-orange-500/40 text-orange-300 hover:bg-orange-500/20"
                >
                  <RotateCcw className="size-3.5" />
                  Force restart
                </Button>
              </div>
            </div>
          )}

          {/* Scrollable body */}
          <ScrollArea className="flex-1 px-4 py-4">
            {/* RPI Phase timeline */}
            <div className="mb-4">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                RPI Timeline
              </div>
              <div className="space-y-0">
                {PHASES.map((p, i) => (
                  <PhaseRow
                    key={p}
                    phase={p}
                    state={getPhaseState(p, phase, status)}
                    startTime={instance.phaseStartTimes[p]}
                    endTime={phaseEndTimes[p]}
                    isLast={i === PHASES.length - 1}
                  />
                ))}
              </div>
            </div>

            <Separator className="my-4" />

            {/* Live log */}
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Logs
              </div>
              <Button size="icon-sm" variant="ghost" onClick={copyLogs} title="Copy logs">
                <Copy className="size-3.5" />
              </Button>
            </div>

            <div className="rounded-lg bg-muted/50 p-3 font-mono text-xs space-y-1">
              {instance.logs.slice(-50).map((line, i) => (
                <div key={i} className="flex gap-2">
                  <span className="shrink-0 text-muted-foreground">{fmtTime(line.timestamp)}</span>
                  <span className={cn(
                    'break-all',
                    line.message.startsWith('ERROR') || line.message.startsWith('ENOENT')
                      ? 'text-red-400'
                      : line.message.startsWith('User:')
                      ? 'text-amber-300'
                      : ''
                  )}>
                    {line.message}
                  </span>
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </ScrollArea>
        </div>

        {/* Footer actions */}
        <div className="shrink-0 flex items-center gap-2 border-t border-border px-4 py-3">
          {(status === 'error' || status === 'hung' || status === 'idle') && (
            <Button size="sm" variant="outline" onClick={onRestart}>
              <RotateCcw className="size-3.5" />
              Restart
            </Button>
          )}
          {status !== 'idle' && (
            <Button size="sm" variant="ghost" onClick={onStop}>
              <Square className="size-3.5" />
              Stop
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={copyLogs} className="ml-auto">
            <Copy className="size-3.5" />
            Copy logs
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
