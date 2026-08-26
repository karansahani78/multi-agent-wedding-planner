'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import { planWedding } from '@/lib/api'
import { WORKFLOW_AGENT_IDS } from '@/lib/graph'
import type {
  AgentStatus,
  ApiError,
  WeddingPlan,
  WorkflowEvent,
  WorkflowStatus,
} from '@/lib/types'

/**
 * Workflow state management — the single source of truth for the graph
 * animation layer. It is deliberately event-driven.
 *
 * Because the backend is a single synchronous request with NO per-agent
 * telemetry, the only genuinely observable events are:
 *   WORKFLOW_STARTED   (request sent)
 *   WORKFLOW_COMPLETED (plan returned; every agent output now exists)
 *   WORKFLOW_FAILED    (request/backend error)
 *
 * Node statuses are derived ONLY from these real events:
 *   - before start        -> all idle
 *   - during the request  -> all workflow nodes 'active' (workflow is running)
 *   - on completion        -> all workflow nodes 'completed' (outputs exist)
 *   - on failure           -> all workflow nodes 'error'
 *
 * When real streaming is added, push granular events through `dispatch`
 * and refine the per-node reducer — the graph/animation layer stays the same.
 */
function statusesFor(event: WorkflowEvent | null): Record<string, AgentStatus> {
  const map: Record<string, AgentStatus> = {}
  const value: AgentStatus =
    event?.type === 'WORKFLOW_STARTED'
      ? 'active'
      : event?.type === 'WORKFLOW_COMPLETED'
        ? 'completed'
        : event?.type === 'WORKFLOW_FAILED'
          ? 'error'
          : 'idle'
  for (const id of WORKFLOW_AGENT_IDS) map[id] = value
  return map
}

export interface WorkflowState {
  status: WorkflowStatus
  nodeStatuses: Record<string, AgentStatus>
  plan: WeddingPlan | null
  error: ApiError | null
  submittedMessage: string | null
}

export function useWorkflow() {
  const [lastEvent, setLastEvent] = useState<WorkflowEvent | null>(null)
  const [plan, setPlan] = useState<WeddingPlan | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const dispatch = useCallback((event: WorkflowEvent) => {
    setLastEvent(event)
    if (event.type === 'WORKFLOW_COMPLETED') setPlan(event.plan)
    if (event.type === 'WORKFLOW_FAILED') setError(event.error)
  }, [])

  const run = useCallback(
    async (message: string) => {
      // Reset prior run.
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      setPlan(null)
      setError(null)
      setSubmittedMessage(message)
      dispatch({ type: 'WORKFLOW_STARTED', message })

      try {
        const result = await planWedding(message, { signal: controller.signal })
        if (controller.signal.aborted) return
        dispatch({ type: 'WORKFLOW_COMPLETED', plan: result })
      } catch (err) {
        if (controller.signal.aborted) return
        dispatch({ type: 'WORKFLOW_FAILED', error: err as ApiError })
      }
    },
    [dispatch],
  )

  const reset = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    setLastEvent(null)
    setPlan(null)
    setError(null)
    setSubmittedMessage(null)
  }, [])

  const status: WorkflowStatus =
    lastEvent?.type === 'WORKFLOW_STARTED'
      ? 'active'
      : lastEvent?.type === 'WORKFLOW_COMPLETED'
        ? 'completed'
        : lastEvent?.type === 'WORKFLOW_FAILED'
          ? 'error'
          : 'idle'

  const nodeStatuses = useMemo(() => statusesFor(lastEvent), [lastEvent])

  const state: WorkflowState = {
    status,
    nodeStatuses,
    plan,
    error,
    submittedMessage,
  }

  return { state, run, reset }
}
