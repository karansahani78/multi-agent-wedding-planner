'use client'

import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from '@xyflow/react'
import type { AgentStatus } from '@/lib/types'

export interface FlowEdgeData {
  label: string
  tool?: boolean
  status: AgentStatus
  [key: string]: unknown
}

export function FlowEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  labelX,
  labelY,
}: EdgeProps) {
  const [edgePath, defaultLabelX, defaultLabelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  })

  const d = (data ?? {}) as FlowEdgeData
  const active = d.status === 'active'
  const completed = d.status === 'completed'
  const isTool = d.tool

  const stroke = completed
    ? 'var(--border-strong)'
    : active
      ? 'var(--foreground)'
      : 'var(--border)'

  return (
    <>
      {/* Static base path (dashed for tool-call edges). */}
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke,
          strokeWidth: 1.5,
          strokeDasharray: isTool ? '4 4' : undefined,
          opacity: d.status === 'idle' ? 0.6 : 1,
          transition: 'stroke 0.3s ease',
        }}
      />

      {/* Flowing dashes while the workflow is running. */}
      {active ? (
        <path
          d={edgePath}
          fill="none"
          stroke="var(--foreground)"
          strokeWidth={1.5}
          strokeDasharray="2 6"
          style={{ animation: 'dash-flow 0.6s linear infinite' }}
        />
      ) : null}

      {/* Traveling packet while running. */}
      {active ? (
        <circle r={3} fill="var(--foreground)">
          <animateMotion dur="1.4s" repeatCount="indefinite" path={edgePath} />
        </circle>
      ) : null}

      <EdgeLabelRenderer>
        <div
          className="pointer-events-none absolute font-mono text-[9px] uppercase tracking-[0.12em]"
          style={{
            transform: `translate(-50%, -50%) translate(${labelX ?? defaultLabelX}px, ${labelY ?? defaultLabelY}px)`,
            color: active ? 'var(--foreground)' : 'var(--faint)',
            background: 'var(--background)',
            padding: '1px 4px',
          }}
        >
          {d.label}
        </div>
      </EdgeLabelRenderer>
    </>
  )
}
