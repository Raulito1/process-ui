import { useState } from 'react'
import { Plus, Terminal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useMockInstances } from '../../hooks/useMockInstances'
import type { RooInstance } from '../../types'
import { InstanceCard } from './InstanceCard'
import { InstanceDetailDrawer } from './InstanceDetailDrawer'
import { NewInstanceWizard } from './NewInstanceWizard'
import { SummaryStats } from './SummaryStats'

export function OrchestratorHub() {
  const {
    instances,
    stats,
    addInstance,
    restartInstance,
    stopInstance,
    replyToInstance,
  } = useMockInstances()

  const [wizardOpen, setWizardOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [replyFocusId, setReplyFocusId] = useState<string | null>(null)

  const selectedInstance = instances.find((i) => i.id === selectedId) ?? null

  function handleSelectInstance(inst: RooInstance) {
    setSelectedId(inst.id)
    setReplyFocusId(null)
  }

  function handleReplyClick(inst: RooInstance) {
    setSelectedId(inst.id)
    setReplyFocusId(inst.id)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-6">
        {/* ── Top bar ─────────────────────────────────────────────────────── */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Terminal className="size-5 text-primary" />
              <h1 className="text-xl font-bold tracking-tight">Orchestrator Hub</h1>
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {stats.running} active instance{stats.running !== 1 ? 's' : ''} running
            </p>
          </div>
          <Button onClick={() => setWizardOpen(true)}>
            <Plus className="size-4" />
            New instance
          </Button>
        </div>

        {/* ── Summary stats ─────────────────────────────────────────────── */}
        <SummaryStats stats={stats} />

        {/* ── Instance list ─────────────────────────────────────────────── */}
        <div className="mt-6 space-y-3">
          {instances.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border py-16 text-center">
              <Terminal className="mx-auto mb-3 size-8 text-muted-foreground/50" />
              <p className="text-sm font-medium text-muted-foreground">No instances yet</p>
              <p className="mt-1 text-xs text-muted-foreground/70">
                Click "+ New instance" to launch your first Roo CLI process
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => setWizardOpen(true)}
              >
                <Plus className="size-3.5" />
                New instance
              </Button>
            </div>
          ) : (
            instances.map((inst) => (
              <InstanceCard
                key={inst.id}
                instance={inst}
                onSelect={() => handleSelectInstance(inst)}
                onRestart={() => restartInstance(inst.id)}
                onStop={() => stopInstance(inst.id)}
                onReply={() => handleReplyClick(inst)}
              />
            ))
          )}
        </div>
      </div>

      {/* ── New instance wizard ────────────────────────────────────────── */}
      <NewInstanceWizard
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        onLaunch={(config) => addInstance(config)}
        nextIndex={instances.length + 1}
      />

      {/* ── Instance detail drawer ────────────────────────────────────── */}
      <InstanceDetailDrawer
        instance={selectedInstance}
        open={selectedId !== null}
        onOpenChange={(v) => !v && setSelectedId(null)}
        onRestart={() => selectedId && restartInstance(selectedId)}
        onStop={() => selectedId && stopInstance(selectedId)}
        onReply={(reply) => selectedId && replyToInstance(selectedId, reply)}
      />
    </div>
  )
}
