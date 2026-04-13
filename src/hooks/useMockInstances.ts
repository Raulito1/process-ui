import { useCallback, useEffect, useRef, useState } from 'react'
import type { LogLine, NewInstanceConfig, Phase, RooInstance } from '../types'

const RUNNING_LOG_LINES: Record<string, string[]> = {
  research: [
    'Scanning codebase structure…',
    'Reading src/index.ts…',
    'Analyzing dependencies…',
    'Found 23 relevant files',
    'Reading src/auth/middleware.ts…',
    'Mapping API surface area…',
    'Extracting type definitions…',
    'Cross-referencing imports…',
    'Scanning test coverage…',
    'Research phase complete',
  ],
  plan: [
    'Drafting implementation plan…',
    'Identifying breaking changes…',
    'Estimating scope: 4 files',
    'Planning migration strategy…',
    'Checking for existing patterns…',
    'Validating approach against codebase…',
    'Resolving dependency order…',
    'Plan finalized — 3 phases',
  ],
  implement: [
    'Creating src/auth/oauth.ts…',
    'Writing token refresh logic…',
    'Implementing PKCE flow…',
    'Adding error boundary…',
    'Wiring up session store…',
    'Updating route guards…',
    'Running type checks…',
    'Fixing type error in auth.ts:42…',
    'Writing unit tests…',
    'Implementation complete',
  ],
}

const now = () => new Date()
const minsAgo = (m: number) => new Date(Date.now() - m * 60 * 1000)

const SEED_INSTANCES: RooInstance[] = [
  {
    id: '1',
    label: 'Instance #1',
    task: 'feat/auth — OAuth integration',
    phase: 'implement',
    status: 'running',
    lastLog: 'Writing token refresh logic',
    lastLogTime: minsAgo(0),
    createdAt: minsAgo(18),
    logs: [
      { timestamp: minsAgo(18), message: 'Instance started' },
      { timestamp: minsAgo(17), message: 'Research phase started' },
      { timestamp: minsAgo(14), message: 'Scanning codebase structure…' },
      { timestamp: minsAgo(12), message: 'Research complete — 23 files analysed' },
      { timestamp: minsAgo(11), message: 'Plan phase started' },
      { timestamp: minsAgo(9), message: 'Drafting implementation plan…' },
      { timestamp: minsAgo(7), message: 'Plan finalized — 3 phases' },
      { timestamp: minsAgo(6), message: 'Implement phase started' },
      { timestamp: minsAgo(3), message: 'Creating src/auth/oauth.ts…' },
      { timestamp: minsAgo(1), message: 'Writing token refresh logic' },
    ],
    phaseStartTimes: {
      research: minsAgo(17),
      plan: minsAgo(11),
      implement: minsAgo(6),
    },
  },
  {
    id: '2',
    label: 'Instance #2',
    task: 'refactor/db-layer',
    phase: 'plan',
    status: 'attention',
    lastLog: 'Waiting for user input on migration target',
    lastLogTime: minsAgo(2),
    pendingQuestion: 'Should the migration target Postgres 15 or Postgres 16?',
    createdAt: minsAgo(25),
    logs: [
      { timestamp: minsAgo(25), message: 'Instance started' },
      { timestamp: minsAgo(24), message: 'Research phase started' },
      { timestamp: minsAgo(19), message: 'Scanning database schema…' },
      { timestamp: minsAgo(15), message: 'Found 8 migration files' },
      { timestamp: minsAgo(14), message: 'Research complete' },
      { timestamp: minsAgo(13), message: 'Plan phase started' },
      { timestamp: minsAgo(8), message: 'Drafting migration strategy…' },
      { timestamp: minsAgo(2), message: 'Waiting for user input on migration target' },
    ],
    phaseStartTimes: {
      research: minsAgo(24),
      plan: minsAgo(13),
    },
  },
  {
    id: '3',
    label: 'Instance #3',
    task: 'fix/payment-webhook',
    phase: 'implement',
    status: 'error',
    lastLog: "ENOENT: no such file or directory '.env'",
    lastLogTime: minsAgo(5),
    createdAt: minsAgo(30),
    logs: [
      { timestamp: minsAgo(30), message: 'Instance started' },
      { timestamp: minsAgo(29), message: 'Research phase started' },
      { timestamp: minsAgo(22), message: 'Reading src/webhooks/stripe.ts…' },
      { timestamp: minsAgo(18), message: 'Research complete' },
      { timestamp: minsAgo(17), message: 'Plan phase started' },
      { timestamp: minsAgo(12), message: 'Plan complete — 2 files to patch' },
      { timestamp: minsAgo(11), message: 'Implement phase started' },
      { timestamp: minsAgo(7), message: 'Patching src/webhooks/stripe.ts…' },
      { timestamp: minsAgo(5), message: "ENOENT: no such file or directory '.env'" },
    ],
    phaseStartTimes: {
      research: minsAgo(29),
      plan: minsAgo(17),
      implement: minsAgo(11),
    },
  },
  {
    id: '4',
    label: 'Instance #4',
    task: 'feat/analytics',
    phase: 'research',
    status: 'running',
    lastLog: 'Scanning codebase, reading src/metrics/*',
    lastLogTime: minsAgo(0),
    createdAt: minsAgo(5),
    logs: [
      { timestamp: minsAgo(5), message: 'Instance started' },
      { timestamp: minsAgo(4), message: 'Research phase started' },
      { timestamp: minsAgo(2), message: 'Analysing src/metrics/*' },
      { timestamp: minsAgo(0), message: 'Scanning codebase, reading src/metrics/*' },
    ],
    phaseStartTimes: {
      research: minsAgo(4),
    },
  },
]

let nextId = 5

export function useMockInstances() {
  const [instances, setInstances] = useState<RooInstance[]>(SEED_INSTANCES)
  const intervalsRef = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map())

  const addLogLine = useCallback((id: string, message: string) => {
    const line: LogLine = { timestamp: now(), message }
    setInstances((prev) =>
      prev.map((inst) =>
        inst.id === id
          ? {
              ...inst,
              lastLog: message,
              lastLogTime: line.timestamp,
              logs: [...inst.logs.slice(-49), line],
            }
          : inst
      )
    )
  }, [])

  // Simulate live log lines for running instances
  useEffect(() => {
    const tick = (inst: RooInstance) => {
      if (inst.status !== 'running') return
      const lines = RUNNING_LOG_LINES[inst.phase]
      const msg = lines[Math.floor(Math.random() * lines.length)]
      addLogLine(inst.id, msg)
    }

    instances.forEach((inst) => {
      if (inst.status === 'running' && !intervalsRef.current.has(inst.id)) {
        const interval = setInterval(
          () => {
            setInstances((prev) => {
              const current = prev.find((i) => i.id === inst.id)
              if (current?.status === 'running') tick(current)
              return prev
            })
          },
          2000 + Math.random() * 1000
        )
        intervalsRef.current.set(inst.id, interval)
      } else if (inst.status !== 'running' && intervalsRef.current.has(inst.id)) {
        clearInterval(intervalsRef.current.get(inst.id)!)
        intervalsRef.current.delete(inst.id)
      }
    })

    return () => {}
  }, [instances, addLogLine])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      intervalsRef.current.forEach((interval) => clearInterval(interval))
    }
  }, [])

  const addInstance = useCallback((config: NewInstanceConfig) => {
    const id = String(nextId++)
    const instance: RooInstance = {
      id,
      label: config.label || `Instance #${id}`,
      task: config.task,
      phase: 'research',
      status: 'running',
      lastLog: 'Instance started',
      lastLogTime: now(),
      createdAt: now(),
      logs: [
        { timestamp: now(), message: 'Instance started' },
        { timestamp: now(), message: 'Research phase started' },
      ],
      phaseStartTimes: {
        research: now(),
      },
    }
    setInstances((prev) => [...prev, instance])
    return id
  }, [])

  const updateInstance = useCallback(
    (id: string, updates: Partial<RooInstance>) => {
      setInstances((prev) =>
        prev.map((inst) => (inst.id === id ? { ...inst, ...updates } : inst))
      )
    },
    []
  )

  const removeInstance = useCallback((id: string) => {
    if (intervalsRef.current.has(id)) {
      clearInterval(intervalsRef.current.get(id)!)
      intervalsRef.current.delete(id)
    }
    setInstances((prev) => prev.filter((inst) => inst.id !== id))
  }, [])

  const restartInstance = useCallback((id: string) => {
    setInstances((prev) =>
      prev.map((inst) =>
        inst.id === id
          ? {
              ...inst,
              phase: 'research' as Phase,
              status: 'running',
              stuckSince: undefined,
              pendingQuestion: undefined,
              lastLog: 'Restarted — Research phase started',
              lastLogTime: now(),
              logs: [
                ...inst.logs,
                { timestamp: now(), message: 'Instance restarted' },
                { timestamp: now(), message: 'Research phase started' },
              ],
              phaseStartTimes: { research: now() },
            }
          : inst
      )
    )
  }, [])

  const stopInstance = useCallback((id: string) => {
    if (intervalsRef.current.has(id)) {
      clearInterval(intervalsRef.current.get(id)!)
      intervalsRef.current.delete(id)
    }
    setInstances((prev) =>
      prev.map((inst) =>
        inst.id === id
          ? {
              ...inst,
              status: 'idle',
              stuckSince: undefined,
              logs: [...inst.logs, { timestamp: now(), message: 'Instance stopped' }],
            }
          : inst
      )
    )
  }, [])

  const replyToInstance = useCallback((id: string, reply: string) => {
    setInstances((prev) =>
      prev.map((inst) =>
        inst.id === id
          ? {
              ...inst,
              status: 'running',
              pendingQuestion: undefined,
              lastLog: `User replied: ${reply}`,
              lastLogTime: now(),
              logs: [
                ...inst.logs,
                { timestamp: now(), message: `User: ${reply}` },
                { timestamp: now(), message: 'Resuming…' },
              ],
            }
          : inst
      )
    )
  }, [])

  const stats = {
    total: instances.length,
    running: instances.filter((i) => i.status === 'running').length,
    attention: instances.filter((i) => i.status === 'attention').length,
    errors: instances.filter((i) => i.status === 'error' || i.status === 'hung').length,
  }

  return {
    instances,
    stats,
    addInstance,
    updateInstance,
    removeInstance,
    restartInstance,
    stopInstance,
    replyToInstance,
  }
}
