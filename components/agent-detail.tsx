'use client'

import { AGENT_NODES } from '@/lib/graph'
import type { AgentStatus, WeddingPlan } from '@/lib/types'
import { RequirementsTable } from './requirements-table'

interface AgentDetailProps {
  selectedId: string | null
  nodeStatuses: Record<string, AgentStatus>
  plan: WeddingPlan | null
  submittedMessage: string | null
}

export function AgentDetail({
  selectedId,
  nodeStatuses,
  plan,
  submittedMessage,
}: AgentDetailProps) {
  const node = AGENT_NODES.find((n) => n.id === selectedId)

  if (!node) {
    return (
      <div className="flex h-full flex-col items-start justify-center gap-2 px-1 py-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
          Inspector
        </p>
        <p className="text-sm text-muted">
          Select a node in the graph to inspect what it does and the real data
          it produced.
        </p>
      </div>
    )
  }

  const status = nodeStatuses[node.id] ?? 'idle'

  return (
    <div key={node.id} className="animate-reveal flex flex-col gap-4 py-4">
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
          {node.kind}
        </span>
        <h2 className="text-lg font-semibold text-foreground">{node.label}</h2>
        <code className="font-mono text-[11px] text-muted">{node.source}</code>
      </div>

      <p className="text-sm leading-relaxed text-muted">{node.description}</p>

      {node.tool ? (
        <div className="rounded-[--radius] border border-border bg-surface/60 px-3 py-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
            Tool used
          </span>
          <p className="mt-1 font-mono text-xs text-foreground">{node.tool}</p>
        </div>
      ) : null}

      {/* Real output for this node, shown only after completion. */}
      <OutputSection
        node={node}
        status={status}
        plan={plan}
        submittedMessage={submittedMessage}
      />
    </div>
  )
}

function OutputSection({
  node,
  status,
  plan,
  submittedMessage,
}: {
  node: (typeof AGENT_NODES)[number]
  status: AgentStatus
  plan: WeddingPlan | null
  submittedMessage: string | null
}) {
  const header = (
    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
      Output
    </span>
  )

  // Input node: show the exact submitted message.
  if (node.kind === 'input') {
    return (
      <div className="flex flex-col gap-2">
        {header}
        <div className="rounded-[--radius] border border-border bg-surface/60 px-3 py-2.5 text-sm leading-relaxed text-foreground">
          {submittedMessage ?? (
            <span className="text-faint">No request submitted yet.</span>
          )}
        </div>
      </div>
    )
  }

  if (status !== 'completed' || !plan) {
    return (
      <div className="flex flex-col gap-2">
        {header}
        <p className="text-sm text-faint">
          {status === 'active'
            ? 'Running — output appears when the backend responds.'
            : status === 'error'
              ? 'The workflow failed before producing output.'
              : 'No output yet.'}
        </p>
      </div>
    )
  }

  if (node.outputField === 'requirements') {
    return (
      <div className="flex flex-col gap-2">
        {header}
        <RequirementsTable requirements={plan.requirements} />
      </div>
    )
  }

  if (node.outputField === 'research') {
    return (
      <div className="flex flex-col gap-2">
        {header}
        <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-[--radius] border border-border bg-surface/60 px-3 py-2.5 text-xs leading-relaxed text-muted">
          {plan.research}
        </pre>
      </div>
    )
  }

  if (node.outputField === 'recommendations') {
    return (
      <div className="flex flex-col gap-2">
        {header}
        <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-[--radius] border border-border bg-surface/60 px-3 py-2.5 text-xs leading-relaxed text-foreground">
          {plan.recommendations}
        </pre>
      </div>
    )
  }

  // Output node (Final Plan): summarize the full response.
  return (
    <div className="flex flex-col gap-2">
      {header}
      <p className="text-sm text-muted">
        The complete plan is available below the graph — requirements, research
        and recommendations combined.
      </p>
    </div>
  )
}
