import { useState } from 'react'
import { Trash2, Pencil, Inbox } from 'lucide-react'
import { formatCOP } from '@/lib/currency'
import { formatShortDate } from '@/lib/dates'
import type { Transaction } from '@/types'
import { EditTransactionModal, type SaveOptions } from './EditTransactionModal'
import { iconButton } from '@/components/ui/styles'
import { CategoryIcon, IconTile } from '@/components/ui/CategoryIcon'

interface Props {
  transactions: Transaction[]
  /** Recibe el movimiento completo: quien lo llama muestra qué se va a eliminar */
  onDelete: (tx: Transaction) => void
  onUpdate: (id: number, data: Partial<Transaction>, options: SaveOptions) => Promise<void>
}

export function TransactionList({ transactions, onDelete, onUpdate }: Props) {
  const [editing, setEditing] = useState<Transaction | null>(null)

  if (transactions.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <Inbox size={40} strokeWidth={1.5} className="mx-auto mb-4 text-indigo-200" aria-hidden="true" />
        <p className="text-base">No hay movimientos con estos filtros</p>
      </div>
    )
  }

  return (
    <>
      <ul className="space-y-2">
        {transactions.map((tx) => {
          const name = tx.description || tx.category
          const isIncome = tx.type === 'income'
          return (
            <li key={tx.id} className="glass rounded-2xl pl-4 pr-2 py-4">
              <div className="flex items-start gap-4">
                <IconTile tone={isIncome ? 'income' : 'default'}><CategoryIcon category={tx.category} /></IconTile>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2 pr-2">
                    <p className="text-base text-gray-100 truncate min-w-0">{name}</p>
                    <p className={`shrink-0 text-base font-semibold ${isIncome ? 'text-emerald-300' : 'text-gray-100'}`}>
                      <span className="sr-only">{isIncome ? 'Ingreso de ' : 'Gasto de '}</span>
                      <span aria-hidden="true">{isIncome ? '+' : '−'}</span>{formatCOP(tx.amount)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-gray-400 truncate min-w-0">
                      {/* La fecha primero: si el texto se corta, lo que se pierde es lo menos importante */}
                      {formatShortDate(tx.date)}
                      {` · ${tx.category}`}
                      {tx.payment_method ? ` · ${tx.payment_method}` : ''}
                    </p>
                    <div className="flex items-center shrink-0">
                      <button type="button" onClick={() => setEditing(tx)} className={iconButton} aria-label={`Editar movimiento: ${name}`}>
                        <Pencil size={16} aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => onDelete(tx)} className={`${iconButton} hover:text-rose-400`} aria-label={`Eliminar movimiento: ${name}`}>
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      {editing && (
        <EditTransactionModal
          transaction={editing}
          onSave={(data, options) => onUpdate(editing.id, data, options)}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}
