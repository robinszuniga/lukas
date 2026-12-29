import { Trash2, CheckCircle2, CalendarDays, Pencil, Undo2 } from 'lucide-react'
import { formatCOP } from '@/lib/currency'
import { currentMonth } from '@/lib/dates'
import { CategoryIcon, IconTile } from '@/components/ui/CategoryIcon'
import type { Recurring, PaymentLogEntry } from '@/types'
import { ReminderButton, type ReminderState } from '@/components/reminders/ReminderDialog'
import { iconButton } from '@/components/ui/styles'

interface Props {
  item: Recurring
  /** Último pago hecho desde la app (si es de este mes, se puede deshacer) */
  lastPayment?: PaymentLogEntry
  reminder: ReminderState
  onPost: (item: Recurring) => void
  onUndo: (item: Recurring) => void
  onEdit: (item: Recurring) => void
  onDelete: (item: Recurring) => void
  onReminder: (item: Recurring) => void
}

export function RecurringCard({ item, lastPayment, reminder, onPost, onUndo, onEdit, onDelete, onReminder }: Props) {
  const month = currentMonth()
  const postedThisMonth = item.last_posted === month
  const dayOfMonth = new Date().getDate()
  const isDue = !postedThisMonth && dayOfMonth >= item.day
  const canUndo = postedThisMonth && lastPayment?.period === month

  return (
    <article
      aria-label={`Pago fijo ${item.name}`}
      className={`glass rounded-2xl p-4 ${isDue ? 'border-accent-yellow/40' : 'border-bg-border'}`}
    >
      <div className="flex items-center gap-4 min-w-0">
        <IconTile><CategoryIcon category={item.category} /></IconTile>

        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-gray-100 truncate">{item.name}</h3>
          <p className="text-sm text-gray-400 flex items-start gap-1 min-w-0">
            <CalendarDays size={12} className="shrink-0 mt-1" aria-hidden="true" />
            <span className="break-words min-w-0">
              Cada día {item.day}
              {item.payment_method ? ` · ${item.payment_method}` : ''}
            </span>
          </p>
        </div>

        <span className="shrink-0 text-base font-semibold text-gray-100">{formatCOP(item.amount)}</span>
      </div>

      <div className="flex items-center justify-between gap-2 mt-1">
        {postedThisMonth ? (
          <div className="flex items-center gap-4 min-w-0">
            <span className="text-xs text-accent-green flex items-center gap-1">
              <CheckCircle2 size={12} aria-hidden="true" /> Pagado este mes
            </span>
            {canUndo && (
              <button
                type="button"
                onClick={() => onUndo(item)}
                aria-label={`Deshacer el pago de ${item.name}`}
                className="inline-flex items-center gap-1 min-h-12 text-sm text-accent-cyan"
              >
                <Undo2 size={16} aria-hidden="true" /> Deshacer
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onPost(item)}
            aria-label={`Pagar ${item.name}`}
            className={`h-12 text-sm font-semibold px-4 rounded-2xl border transition-colors whitespace-nowrap min-w-0 ${
              isDue
                ? 'bg-amber-400/15 border-amber-400/40 text-amber-300 hover:bg-amber-400/25'
                : 'bg-emerald-400/15 border-emerald-400/40 text-emerald-300 hover:bg-emerald-400/25'
            }`}
          >
            {isDue ? 'Pagar ya' : 'Pagar'}
          </button>
        )}

        <div className="flex items-center shrink-0">
          <ReminderButton name={item.name} state={reminder} onClick={() => onReminder(item)} />
          <button type="button" onClick={() => onEdit(item)} className={iconButton} aria-label={`Editar pago fijo ${item.name}`}>
            <Pencil size={16} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onDelete(item)} className={`${iconButton} hover:text-rose-400`} aria-label={`Eliminar pago fijo ${item.name}`}>
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  )
}
