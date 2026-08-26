'use client'

import { useState } from 'react'
import type { WorkflowStatus } from '@/lib/types'

const EXAMPLES = [
  'A rustic outdoor wedding in Tuscany for 120 guests next September, budget around €45,000, Italian cuisine, vegetarian options.',
  'Intimate beach wedding in Goa for 40 people in December, budget ₹800,000, boho style, seafood menu.',
  'Elegant winter wedding in New York City for 200 guests, budget $150,000, black-tie, fine dining.',
]

interface RequestPanelProps {
  status: WorkflowStatus
  onSubmit: (message: string) => void
  onReset: () => void
}

export function RequestPanel({ status, onSubmit, onReset }: RequestPanelProps) {
  const [message, setMessage] = useState('')
  const running = status === 'active'

  const submit = () => {
    const trimmed = message.trim()
    if (!trimmed || running) return
    onSubmit(trimmed)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <label
          htmlFor="wedding-message"
          className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint"
        >
          Wedding brief
        </label>
        <span className="font-mono text-[10px] text-faint">
          POST /api/weddings/plan
        </span>
      </div>

      <textarea
        id="wedding-message"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={(e) => {
          if (
            e.key === 'Enter' &&
            (e.metaKey || e.ctrlKey) &&
            !e.nativeEvent.isComposing &&
            e.keyCode !== 229
          ) {
            e.preventDefault()
            submit()
          }
        }}
        placeholder="Describe the wedding: location, date, budget, guest count, style, food preferences..."
        rows={4}
        disabled={running}
        className="w-full resize-none rounded-[--radius] border border-border bg-surface px-3 py-2.5 text-sm leading-relaxed text-foreground outline-none transition-colors placeholder:text-faint focus:border-border-strong disabled:opacity-60"
      />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={submit}
          disabled={running || !message.trim()}
          className="rounded-[--radius] bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-accent-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {running ? 'Running workflow…' : 'Run workflow'}
        </button>
        <button
          type="button"
          onClick={() => {
            setMessage('')
            onReset()
          }}
          disabled={running}
          className="rounded-[--radius] border border-border px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted transition-colors hover:border-border-strong hover:text-foreground disabled:opacity-40"
        >
          Reset
        </button>
        <span className="ml-auto font-mono text-[10px] text-faint">
          ⌘/Ctrl + Enter
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
          Try an example
        </span>
        <div className="flex flex-col gap-1.5">
          {EXAMPLES.map((ex, i) => (
            <button
              key={i}
              type="button"
              onClick={() => !running && setMessage(ex)}
              disabled={running}
              className="text-balance rounded-[--radius] border border-border bg-surface/50 px-3 py-2 text-left text-xs leading-relaxed text-muted transition-colors hover:border-border-strong hover:text-foreground disabled:opacity-40"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
