'use client'

import { useEffect, useState } from 'react'
import { useWorkflow } from '@/hooks/use-workflow'
import { AgentGraph } from '@/components/graph/agent-graph'
import { RequestPanel } from '@/components/request-panel'
import { StatusBar } from '@/components/status-bar'
import { AgentDetail } from '@/components/agent-detail'
import { ResultPanel } from '@/components/result-panel'

export default function Page() {
  const { state, run, reset } = useWorkflow()
  const [selectedId, setSelectedId] = useState<string | null>('user-request')

  // When a run completes, focus the final recommendations node automatically.
  useEffect(() => {
    if (state.status === 'completed') setSelectedId('wedding-planner-agent')
  }, [state.status])

  return (
    <main className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="flex flex-col gap-2 border-b border-border px-5 py-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-[--radius] border border-border-strong font-mono text-[11px] font-bold text-foreground">
              W
            </span>
            <h1 className="text-sm font-semibold tracking-tight text-foreground">
              Multi-Agent Wedding Planner
            </h1>
            <span className="rounded-[--radius] border border-border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-faint">
              Orchestration Console
            </span>
          </div>
          <p className="text-xs text-muted">
            Live view of the Spring Boot agent pipeline — Requirement → Research
            → Wedding Planner.
          </p>
        </div>
        <p className="max-w-md text-pretty font-mono text-[10px] leading-relaxed text-faint">
          The backend returns one synchronous response and does not expose
          per-agent telemetry. Node states reflect the real request lifecycle;
          the event layer is ready for SSE/WebSocket streaming.
        </p>
      </header>

      {/* Body: graph + side rail */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[1fr_380px]">
        {/* Graph column */}
        <section className="flex min-h-[420px] flex-col border-b border-border lg:border-b-0 lg:border-r">
          <StatusBar status={state.status} />
          <div className="relative flex-1">
            <AgentGraph
              nodeStatuses={state.nodeStatuses}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </div>
        </section>

        {/* Control + inspector rail */}
        <aside className="flex flex-col">
          <div className="border-b border-border px-5 py-4">
            <RequestPanel status={state.status} onSubmit={run} onReset={reset} />
          </div>
          <div className="flex-1 px-5">
            <AgentDetail
              selectedId={selectedId}
              nodeStatuses={state.nodeStatuses}
              plan={state.plan}
              submittedMessage={state.submittedMessage}
            />
          </div>
        </aside>
      </div>

      {/* Result */}
      <section className="border-t border-border px-5 py-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
            Final plan
          </h2>
          {state.plan ? (
            <span className="font-mono text-[10px] text-faint">
              WeddingPlan · 3 fields
            </span>
          ) : null}
        </div>
        <ResultPanel
          plan={state.plan}
          error={state.error}
          loading={state.status === 'active'}
        />
      </section>
    </main>
  )
}
