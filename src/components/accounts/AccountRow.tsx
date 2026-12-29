import { useState } from 'react'
import { Trash2, Pencil, Check, X, RefreshCw } from 'lucide-react'
import { formatCOP } from '@/lib/currency'
import { parseMoney, toInputAmount } from '@/lib/money'
import type { Account } from '@/types'
import { iconButton } from '@/components/ui/styles'
import { AmountInput } from '@/components/ui/AmountInput'

interface Props {
  account: Account
  onUpdateBalance: (id: number, balance: number) => void
  onEdit: (account: Account) => void
  onDelete: (account: Account) => void
}

export function AccountRow({ account, onUpdateBalance, onEdit, onDelete }: Props) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(toInputAmount(account.balance))
  const [invalid, setInvalid] = useState(false)

  const handleSave = () => {
    const text = value.trim()
    // Un saldo puede ser cero
    const v = text === '' || /^0+$/.test(text) ? 0 : parseMoney(text)
    if (v === null) { setInvalid(true); return }
    onUpdateBalance(account.id, v)
    setEditing(false)
    setInvalid(false)
  }

  return (
    <li className="glass rounded-2xl pl-4 pr-2 pt-4 pb-2 min-w-0">
      <div className="flex items-center gap-4 min-w-0 pr-2">
        <span className="shrink-0 w-3 h-3 rounded-full" style={{ backgroundColor: account.color, boxShadow: `0 0 12px ${account.color}` }} aria-hidden="true" />
        <span className="text-base text-gray-100 truncate flex-1 min-w-0">{account.name}</span>
        {!editing && (
          <span className={`text-base font-semibold shrink-0 ${account.balance >= 0 ? 'text-cyan-300' : 'text-rose-400'}`}>
            {formatCOP(account.balance)}
          </span>
        )}
      </div>

      {editing ? (
        <div className="flex items-center gap-2 mt-2 pl-7">
          <AmountInput
            value={value}
            onValueChange={(v) => { setValue(v); setInvalid(false) }}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(false) }}
            autoFocus
            aria-label={`Nuevo saldo de ${account.name}`}
            aria-invalid={invalid || undefined}
            className={`flex-1 min-w-0 h-12 bg-white/[0.06] border rounded-2xl px-4 text-base text-white outline-none ${invalid ? 'border-accent-red' : 'border-accent-indigo'}`}
          />
          <button type="button" onClick={handleSave} aria-label="Guardar saldo" className={`${iconButton} text-emerald-300`}><Check size={20} aria-hidden="true" /></button>
          <button type="button" onClick={() => { setEditing(false); setInvalid(false) }} aria-label="Cancelar" className={iconButton}><X size={20} aria-hidden="true" /></button>
        </div>
      ) : (
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => { setValue(toInputAmount(account.balance)); setEditing(true) }}
            className={iconButton}
            aria-label={`Actualizar saldo de ${account.name}`}
          >
            <RefreshCw size={16} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onEdit(account)} className={iconButton} aria-label={`Editar cuenta ${account.name}`}>
            <Pencil size={16} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onDelete(account)} className={`${iconButton} hover:text-rose-400`} aria-label={`Eliminar cuenta ${account.name}`}>
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      {invalid && <p role="alert" className="text-sm text-rose-400 pb-2 pl-7">Monto inválido</p>}
    </li>
  )
}
