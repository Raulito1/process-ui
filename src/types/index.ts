export type Phase = 'research' | 'plan' | 'implement'

export type InstanceStatus =
  | 'running'
  | 'attention'
  | 'error'
  | 'hung'
  | 'ready'
  | 'idle'

export interface LogLine {
  timestamp: Date
  message: string
}

export interface RooInstance {
  id: string
  label: string
  task: string
  phase: Phase
  status: InstanceStatus
  lastLog: string
  lastLogTime: Date
  stuckSince?: Date
  pendingQuestion?: string
  createdAt: Date
  logs: LogLine[]
  phaseStartTimes: {
    research?: Date
    plan?: Date
    implement?: Date
  }
}

export interface NewInstanceConfig {
  label: string
  task: string
  workingDir: string
  model: string
  maxTokens: number
  apiKey: string
  mode: 'auto' | 'manual'
}
