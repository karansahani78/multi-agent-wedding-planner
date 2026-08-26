'use client'

import type { WorkflowStatus } from '@/lib/types'

const COPY: Record<WorkflowStatus, { label: string; detail: string }> = {
  idle: {
    label: 'Idle',
    detail: 'Waiting for a wedding brief.',
  },
  active: {
    label: 'Workflow active',
    detail:
      'Request in flight. The backend runs the agents sequentially and returns one response.',
  },
  completed: {
    label: 'Completed',
    detail: 'Plan returned. Every agent output below is real backend data.',
  },
  error: {
    label: 'Failed',
    detail: 'The backend request failed. See the error below.',
  },
}

export function StatusBar({ status }: { status: WorkflowStatus }) {
  const copy = COPY[status]
  return (
    <div className="flex items-center gap-3 border-b border-border bg-surface/50 px-4 py-2.5">
      <span
        className={`h-2 w-2 rounded-full ${
          status === 'idle' ? 'bg-faint' : 'bg-foreground'
        } ${status === 'active' ? 'animate-node-pulse' : ''}`}
        aria-hidden
      />
      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
        {copy.label}
      </span>
      <span className="hidden text-xs text-muted sm:inline">{copy.detail}</span>
    </div>
  )
}
