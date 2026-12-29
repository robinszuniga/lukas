import { AlertTriangle, AlertCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { formatCOP } from '@/lib/currency'
import { budgetStateLabel, type BudgetLine } from '@/lib/budgets'
import { CategoryIcon } from '@/components/ui/CategoryIcon'

const BAR_COLOR = { ok: 'bg-gradient-to-r from-indigo-400 to-cyan-300', near: 'bg-amber-400', over: 'bg-rose-400' } as const
const TEXT_COLOR = { ok: 'text-gray-400', near: 'text-amber-300', over: 'text-rose-400' } as const

interface Props {
  line: BudgetLine
  /** Versión reducida para el resumen de Hoy */
  compact?: boolean
  /** Botones (editar, quitar) a la derecha del título */
  actions?: ReactNode
}

/** Una categoría con su límite: gastado, lo que queda y aviso cuando se acerca o se pasa. */
export function BudgetBar({ line, compact, actions }: Props) {
  const pct = Math.round(line.ratio * 100)
  const remainingText = line.remaining >= 0
    ? `Quedan ${formatCOP(line.remaining)}`
    : `Te pasaste por ${formatCOP(Math.abs(line.remaining))}`

  return (
    <div>
      {actions ? (
        // Con botones: nombre y botones arriba, montos en su propia línea (si no, el nombre se corta)
        <>
          <div className="flex items-center justify-between gap-2 -mt-2 -mr-2">
            <p className="text-base font-medium text-gray-100 truncate min-w-0 flex items-center gap-2">
              <CategoryIcon category={line.category} size={16} className="text-indigo-200 shrink-0" />
              <span className="truncate">{line.category}</span>
            </p>
            <div className="flex items-center shrink-0">{actions}</div>
          </div>
          <p className="text-sm text-gray-200 mb-2">
            {formatCOP(line.spent)} <span className="text-gray-400">de {formatCOP(line.limit)}</span>
          </p>
        </>
      ) : (
        // Si no caben en una línea, los montos bajan a la siguiente: el nombre nunca se corta
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-2">
          <p className={`${compact ? 'text-sm' : 'text-base font-medium'} text-gray-100 flex items-center gap-2`}>
            <CategoryIcon category={line.category} size={16} className="text-indigo-200 shrink-0" />
            <span>{line.category}</span>
          </p>
          <p className="text-sm text-gray-200 shrink-0">
            {formatCOP(line.spent)} <span className="text-gray-400">de {formatCOP(line.limit)}</span>
          </p>
        </div>
      )}

      <div
        role="progressbar"
        aria-label={`Presupuesto de ${line.category}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(pct, 100)}
        aria-valuetext={`${pct}% usado. ${remainingText}. ${budgetStateLabel(line.state)}.`}
        className="h-2 bg-white/[0.08] rounded-full overflow-hidden"
      >
        <div className={`h-full rounded-full ${BAR_COLOR[line.state]}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>

      <p className={`text-xs mt-2 flex items-center gap-1 ${TEXT_COLOR[line.state]}`}>
        {line.state === 'over' && <AlertCircle size={12} className="shrink-0" aria-hidden="true" />}
        {line.state === 'near' && <AlertTriangle size={12} className="shrink-0" aria-hidden="true" />}
        <span>
          {line.state === 'over' && 'Límite superado. '}
          {line.state === 'near' && 'Cerca del límite. '}
          {remainingText} · {pct}%
        </span>
      </p>
    </div>
  )
}
