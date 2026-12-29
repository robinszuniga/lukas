import { useId, useState } from 'react'
import { Trash2, Plus, Pencil } from 'lucide-react'
import { formatCOP } from '@/lib/currency'
import { amountErrorMessage, parseMoney } from '@/lib/money'
import { formatDate } from '@/lib/dates'
import type { Goal } from '@/types'
import { iconButton, inputClass } from '@/components/ui/styles'
import { AmountInput } from '@/components/ui/AmountInput'

interface Props {
  goal: Goal
  onAdd: (id: number, amount: number) => void
  onEdit: (goal: Goal) => void
  onDelete: (goal: Goal) => void
}

export function GoalCard({ goal, onAdd, onEdit, onDelete }: Props) {
  const [adding, setAdding] = useState(false)
  const [inputVal, setInputVal] = useState('')
  const [error, setError] = useState<string | null>(null)
  const inputId = useId()
  const pct = goal.target_amount > 0 ? Math.min((goal.saved_amount / goal.target_amount) * 100, 100) : 0
  const done = pct >= 100

  const handleAdd = () => {
    const amount = parseMoney(inputVal)
    if (amount === null) { setError(amountErrorMessage()); return }
    onAdd(goal.id, amount)
    setInputVal('')
    setError(null)
    setAdding(false)
  }

  return (
    <article aria-label={`Meta ${goal.name}`} className={`glass rounded-2xl p-4 ${done ? 'border-accent-green/40' : 'border-bg-border'}`}>
      <div className="flex items-start gap-2 mb-4 min-w-0">
        <span className="text-2xl shrink-0" aria-hidden="true">{goal.emoji}</span>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-white break-words">{goal.name}</h3>
          {goal.deadline && <p className="text-xs text-gray-400">Para el {formatDate(goal.deadline)}</p>}
        </div>
        <div className="flex items-center shrink-0">
          {!done && (
            <button
              type="button"
              onClick={() => setAdding(!adding)}
              aria-expanded={adding}
              aria-label={`Abonar a la meta ${goal.name}`}
              className={`${iconButton} !text-indigo-300 border border-accent-indigo/50 bg-accent-indigo/10`}
            >
              <Plus size={15} aria-hidden="true" />
            </button>
          )}
          <button type="button" onClick={() => onEdit(goal)} className={iconButton} aria-label={`Editar meta ${goal.name}`}>
            <Pencil size={16} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onDelete(goal)} className={`${iconButton} hover:text-rose-400`} aria-label={`Eliminar meta ${goal.name}`}>
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mb-2">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>{formatCOP(goal.saved_amount)} ahorrado</span>
          <span className={done ? 'text-accent-green font-medium' : ''}>{Math.round(pct)}%</span>
        </div>
        <div
          role="progressbar"
          aria-label={`Avance de la meta ${goal.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pct)}
          className="w-full bg-white/[0.06] rounded-full h-2"
        >
          <div
            className={`h-2 rounded-full transition-all ${done ? 'bg-accent-green' : 'bg-gradient-to-r from-accent-indigo to-accent-cyan'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>Meta: {formatCOP(goal.target_amount)}</span>
          {!done && <span>Faltan {formatCOP(goal.target_amount - goal.saved_amount)}</span>}
        </div>
      </div>

      {adding && (
        <div className="mt-4">
          <label htmlFor={inputId} className="sr-only">Monto a abonar a {goal.name}</label>
          <div className="flex gap-2">
            <AmountInput
              id={inputId}
              value={inputVal}
              onValueChange={(v) => { setInputVal(v); setError(null) }}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="Monto a abonar"
              autoFocus
              aria-invalid={error ? true : undefined}
              className={`${inputClass} flex-1`}
            />
            <button
              type="button"
              onClick={handleAdd}
              className="shrink-0 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm transition-colors"
            >
              Abonar
            </button>
          </div>
          {error && <p role="alert" className="text-xs text-rose-400 mt-1">{error}</p>}
        </div>
      )}
    </article>
  )
}
