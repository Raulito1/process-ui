import { useState } from 'react'
import { Check, ChevronRight, Folder, KeyRound, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import type { NewInstanceConfig } from '../../types'

// ─── Step indicator ────────────────────────────────────────────────────────────

const STEPS = [
  { label: 'Identity', description: 'Label & task' },
  { label: 'Config', description: 'Model & tokens' },
  { label: 'Review', description: 'Confirm & launch' },
]

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-1">
      {STEPS.map((step, i) => (
        <div key={i} className="flex items-center gap-1">
          <div className="flex flex-col items-center">
            <div
              className={cn(
                'flex size-6 items-center justify-center rounded-full text-xs font-bold border transition-colors',
                i < current
                  ? 'bg-green-500 border-green-500 text-white'
                  : i === current
                  ? 'bg-primary border-primary text-primary-foreground'
                  : 'bg-muted border-border text-muted-foreground'
              )}
            >
              {i < current ? <Check className="size-3" /> : i + 1}
            </div>
            <span
              className={cn(
                'mt-1 text-xs whitespace-nowrap',
                i === current ? 'text-foreground font-medium' : 'text-muted-foreground'
              )}
            >
              {step.label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={cn(
                'mb-4 h-px w-8 transition-colors',
                i < current ? 'bg-green-500' : 'bg-border'
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Field helpers ─────────────────────────────────────────────────────────────

function Field({
  label,
  children,
  hint,
}: {
  label: string
  children: React.ReactNode
  hint?: string
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right break-all">{value}</span>
    </div>
  )
}

// ─── Models ────────────────────────────────────────────────────────────────────

const MODEL_OPTIONS = [
  { value: 'claude-opus-4-5', label: 'Claude Opus 4.5' },
  { value: 'claude-sonnet-4-5', label: 'Claude Sonnet 4.5' },
  { value: 'claude-haiku-4-5', label: 'Claude Haiku 4.5' },
]

// ─── Wizard ────────────────────────────────────────────────────────────────────

const DEFAULT_CONFIG: NewInstanceConfig = {
  label: '',
  task: '',
  workingDir: '',
  model: 'claude-sonnet-4-5',
  maxTokens: 32000,
  apiKey: '',
  mode: 'auto',
}

interface NewInstanceWizardProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onLaunch: (config: NewInstanceConfig) => void
  nextIndex: number
}

export function NewInstanceWizard({
  open,
  onOpenChange,
  onLaunch,
  nextIndex,
}: NewInstanceWizardProps) {
  const [step, setStep] = useState(0)
  const [config, setConfig] = useState<NewInstanceConfig>({
    ...DEFAULT_CONFIG,
    label: `Instance #${nextIndex}`,
  })
  const [launching, setLaunching] = useState(false)

  function update<K extends keyof NewInstanceConfig>(key: K, value: NewInstanceConfig[K]) {
    setConfig((c) => ({ ...c, [key]: value }))
  }

  function handleOpen(v: boolean) {
    if (!v) {
      setStep(0)
      setConfig({ ...DEFAULT_CONFIG, label: `Instance #${nextIndex}` })
    }
    onOpenChange(v)
  }

  function handleLaunch() {
    setLaunching(true)
    setTimeout(() => {
      onLaunch(config)
      setLaunching(false)
      handleOpen(false)
    }, 600)
  }

  const canNext =
    step === 0
      ? config.label.trim() && config.task.trim()
      : step === 1
      ? !!config.model
      : true

  return (
    <Sheet open={open} onOpenChange={handleOpen}>
      <SheetContent side="right" className="flex w-full max-w-md flex-col gap-0 p-0">
        <SheetHeader className="shrink-0">
          <SheetTitle>New instance</SheetTitle>
          <SheetDescription>Configure and launch a Roo CLI process</SheetDescription>
          <div className="mt-3">
            <StepIndicator current={step} />
          </div>
        </SheetHeader>

        <Separator />

        {/* Step content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 0 && (
            <div className="space-y-4">
              <Field label="Instance label">
                <Input
                  value={config.label}
                  onChange={(e) => update('label', e.target.value)}
                  placeholder="Instance #5"
                />
              </Field>
              <Field label="Task description" hint="Short description of what this instance is doing">
                <Input
                  value={config.task}
                  onChange={(e) => update('task', e.target.value)}
                  placeholder="feat/auth — OAuth integration"
                />
              </Field>
              <Field label="Working directory">
                <div className="relative">
                  <Folder className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={config.workingDir}
                    onChange={(e) => update('workingDir', e.target.value)}
                    placeholder="/Users/me/projects/my-app"
                    className="pl-8"
                  />
                </div>
              </Field>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <Field label="Model">
                <Select
                  value={config.model}
                  onValueChange={(v) => update('model', v)}
                  options={MODEL_OPTIONS}
                />
              </Field>
              <Field
                label={`Max tokens — ${(config.maxTokens / 1000).toFixed(0)}k`}
                hint="Token budget for this instance"
              >
                <Slider
                  value={[config.maxTokens]}
                  onValueChange={([v]) => update('maxTokens', v)}
                  min={1000}
                  max={100000}
                  step={1000}
                  className="mt-2"
                />
                <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                  <span>1k</span>
                  <span>100k</span>
                </div>
              </Field>
              <Field
                label="API key"
                hint="Leave blank to use the ANTHROPIC_API_KEY environment variable"
              >
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="password"
                    value={config.apiKey}
                    onChange={(e) => update('apiKey', e.target.value)}
                    placeholder="Uses env ANTHROPIC_API_KEY if blank"
                    className="pl-8"
                  />
                </div>
              </Field>
              <Field label="Approval mode">
                <div className="flex rounded-lg border border-border overflow-hidden">
                  {(['auto', 'manual'] as const).map((m) => (
                    <button
                      key={m}
                      className={cn(
                        'flex-1 py-1.5 text-sm transition-colors capitalize',
                        config.mode === m
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-muted'
                      )}
                      onClick={() => update('mode', m)}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-2.5">
                <ReviewRow label="Label" value={config.label} />
                <Separator />
                <ReviewRow label="Task" value={config.task} />
                <Separator />
                <ReviewRow label="Working dir" value={config.workingDir || '(current)'} />
                <Separator />
                <ReviewRow label="Model" value={config.model} />
                <Separator />
                <ReviewRow label="Max tokens" value={`${(config.maxTokens / 1000).toFixed(0)}k`} />
                <Separator />
                <ReviewRow label="API key" value={config.apiKey ? '••••••••' : 'env ANTHROPIC_API_KEY'} />
                <Separator />
                <ReviewRow label="Mode" value={config.mode} />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 flex items-center justify-between gap-3 border-t border-border px-6 py-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => (step > 0 ? setStep(step - 1) : handleOpen(false))}
          >
            {step === 0 ? 'Cancel' : 'Back'}
          </Button>

          {step < 2 ? (
            <Button
              size="sm"
              onClick={() => setStep(step + 1)}
              disabled={!canNext}
            >
              Next
              <ChevronRight className="size-3.5" />
            </Button>
          ) : (
            <Button size="sm" onClick={handleLaunch} disabled={launching}>
              {launching ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Check className="size-3.5" />
              )}
              Launch instance
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
