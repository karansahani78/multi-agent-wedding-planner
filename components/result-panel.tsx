'use client'

import { useState } from 'react'
import type { ApiError, WeddingPlan } from '@/lib/types'
import { RequirementsTable } from './requirements-table'

type Tab = 'requirements' | 'research' | 'recommendations'

const TABS: { id: Tab; label: string }[] = [
  { id: 'requirements', label: 'Requirements' },
  { id: 'research', label: 'Research' },
  { id: 'recommendations', label: 'Recommendations' },
]

export function ResultPanel({
  plan,
  error,
  loading,
}: {
  plan: WeddingPlan | null
  error: ApiError | null
  loading: boolean
}) {
  const [tab, setTab] = useState<Tab>('recommendations')

  if (error) {
    return (
      <div className="animate-reveal rounded-[--radius] border border-border-strong bg-surface px-4 py-4">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
            Error
          </span>
          {error.status ? (
            <span className="rounded-[--radius] border border-border px-1.5 py-0.5 font-mono text-[10px] text-foreground">
              HTTP {error.status}
            </span>
          ) : null}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-foreground">
          {error.message}
        </p>
        {error.status === 429 ? (
          <p className="mt-2 text-xs leading-relaxed text-muted">
            The backend is rate limited (OpenRouter free tier). Wait a moment
            and run the workflow again.
          </p>
        ) : null}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="rounded-[--radius] border border-border bg-surface/50 px-4 py-6">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 animate-node-pulse rounded-full bg-foreground" />
          <span className="text-sm text-muted">
            Waiting for the backend to return the full plan…
          </span>
        </div>
        <div className="mt-4 flex flex-col gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="relative h-3 overflow-hidden rounded-[--radius] bg-surface-raised"
            >
              <span
                className="absolute inset-y-0 left-0 w-1/3 bg-border-strong/50"
                style={{ animation: 'sweep 1.4s ease-in-out infinite' }}
              />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!plan) {
    return (
      <div className="rounded-[--radius] border border-dashed border-border bg-surface/30 px-4 py-8 text-center">
        <p className="text-sm text-muted">
          The final wedding plan will appear here once a workflow completes.
        </p>
      </div>
    )
  }

  return (
    <div className="animate-reveal flex flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-[--radius] border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
              tab === t.id
                ? 'border-border-strong bg-surface-raised text-foreground'
                : 'border-border bg-surface/40 text-muted hover:text-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'requirements' ? (
        <RequirementsTable requirements={plan.requirements} />
      ) : null}

      {tab === 'research' ? (
        <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap rounded-[--radius] border border-border bg-surface/50 px-4 py-3 text-xs leading-relaxed text-muted">
          {plan.research}
        </pre>
      ) : null}

      {tab === 'recommendations' ? (
        <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap rounded-[--radius] border border-border bg-surface/50 px-4 py-3 text-sm leading-relaxed text-foreground">
          {plan.recommendations}
        </pre>
      ) : null}
    </div>
  )
}
