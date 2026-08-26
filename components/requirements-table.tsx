'use client'

import type { WeddingRequirements } from '@/lib/types'

const ROWS: { key: keyof WeddingRequirements; label: string }[] = [
  { key: 'location', label: 'Location' },
  { key: 'date', label: 'Date' },
  { key: 'budget', label: 'Budget' },
  { key: 'currency', label: 'Currency' },
  { key: 'guestCount', label: 'Guests' },
  { key: 'weddingStyle', label: 'Style' },
  { key: 'foodPreference', label: 'Food' },
  { key: 'additionalRequirements', label: 'Additional' },
]

export function RequirementsTable({
  requirements,
}: {
  requirements: WeddingRequirements
}) {
  return (
    <dl className="divide-y divide-border overflow-hidden rounded-[--radius] border border-border">
      {ROWS.map(({ key, label }) => {
        const value = requirements[key]
        const display =
          value === null || value === undefined || value === ''
            ? null
            : String(value)
        return (
          <div
            key={key}
            className="flex items-start justify-between gap-4 bg-surface/50 px-3 py-2"
          >
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
              {label}
            </dt>
            <dd
              className={`text-right text-xs leading-relaxed ${
                display ? 'text-foreground' : 'text-faint italic'
              }`}
            >
              {display ?? 'not specified'}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
