import type { ReactNode } from 'react'
import { monthLabel, currentMonth } from '@/lib/dates'

interface Props {
  title: string
  subtitle?: string
  /** Acciones a la derecha (iconos, botones) */
  right?: ReactNode
  showMonth?: boolean
}

export function Header({ title, subtitle, right, showMonth = true }: Props) {
  return (
    <header className="mb-6 flex items-center justify-between gap-4 min-h-12">
      <div className="min-w-0">
        <h1 className="font-display text-title font-semibold text-white tracking-tight truncate">{title}</h1>
        {subtitle && <p className="text-sm text-gray-400">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {right}
        {showMonth && (
          <span className="glass h-8 inline-flex items-center px-3 text-xs text-gray-300 rounded-full capitalize whitespace-nowrap">
            {monthLabel(currentMonth())}
          </span>
        )}
      </div>
    </header>
  )
}
