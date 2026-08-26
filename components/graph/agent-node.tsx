'use client'

import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { AgentStatus } from '@/lib/types'
import type { NodeKind } from '@/lib/graph'

export interface AgentNodeData {
  label: string
  source: string
  kind: NodeKind
  status: AgentStatus
  outputField?: string
  tool?: string
  [key: string]: unknown
}

const STATUS_LABEL: Record<AgentStatus, string> = {
  idle: 'IDLE',
  active: 'RUNNING',
  completed: 'DONE',
  error: 'ERROR',
}

function statusClasses(status: AgentStatus) {
  switch (status) {
    case 'active':
      return {
        box: 'border-border-strong bg-surface-raised animate-node-pulse',
        dot: 'bg-foreground',
        badge: 'text-foreground',
      }
    case 'completed':
      return {
        box: 'border-border-strong bg-surface',
        dot: 'bg-foreground',
        badge: 'text-foreground',
      }
    case 'error':
      return {
        box: 'border-foreground bg-surface',
        dot: 'bg-foreground',
        badge: 'text-foreground',
      }
    default:
      return {
        box: 'border-border bg-surface/60',
        dot: 'bg-faint',
        badge: 'text-faint',
      }
  }
}

export function AgentNode({ data }: NodeProps) {
  const d = data as AgentNodeData
  const s = statusClasses(d.status)
  const isTool = d.kind === 'tool'

  return (
    <div
      className={`w-[220px] rounded-[--radius] border px-4 py-3 transition-colors duration-300 ${s.box}`}
    >
      <Handle
        type="target"
        position={isTool ? Position.Top : Position.Left}
        className="!h-1.5 !w-1.5 !border-0 !bg-border-strong"
      />

      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-faint">
          {isTool ? 'tool' : d.kind === 'agent' ? 'agent' : d.kind}
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className={`h-1.5 w-1.5 rounded-full ${s.dot} ${
              d.status === 'active' ? 'animate-node-pulse' : ''
            }`}
          />
          <span className={`font-mono text-[10px] tracking-[0.1em] ${s.badge}`}>
            {STATUS_LABEL[d.status]}
          </span>
        </span>
      </div>

      <h3 className="mt-2 text-pretty text-sm font-semibold leading-tight text-foreground">
        {d.label}
      </h3>
      <p className="mt-1 font-mono text-[10px] leading-relaxed text-muted">
        {d.source}
      </p>

      {d.tool ? (
        <p className="mt-2 font-mono text-[10px] text-faint">↳ {d.tool}</p>
      ) : null}

      <Handle
        type="source"
        position={isTool ? Position.Top : Position.Right}
        className="!h-1.5 !w-1.5 !border-0 !bg-border-strong"
      />
    </div>
  )
}
