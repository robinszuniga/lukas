import { useState } from 'react'
import { Trash2, Pencil, Check, X, CreditCard as CardIcon } from 'lucide-react'
import { formatCOP } from '@/lib/currency'
import { parseMoney, toInputAmount } from '@/lib/money'
import { AmountInput } from '@/components/ui/AmountInput'
import { daysUntilBilling } from '@/lib/dates'
import type { CreditCard } from '@/types'
import { iconButton } from '@/components/ui/styles'

interface Props {
  card: CreditCard
  onDelete: (card: CreditCard) => void
  onUpdate: (id: number, data: Partial<CreditCard>) => void
  onEdit: (card: CreditCard) => void
}

export function CreditCardCard({ card, onDelete, onUpdate, onEdit }: Props) {
  const [editing, setEditing] = useState(false)
  const [balance, setBalance] = useState(toInputAmount(card.current_balance))
  const [invalid, setInvalid] = useState(false)

  const usePct = card.credit_limit > 0 ? (card.current_balance / card.credit_limit) * 100 : 0
  const available = card.credit_limit - card.current_balance
  const days = card.billing_day ? daysUntilBilling(card.billing_day) : null
  const label = `${card.bank_name}${card.last_four ? ` terminada en ${card.last_four}` : ''}`

  const isHigh = usePct >= 80
  const isMid = usePct >= 50 && usePct < 80

  const handleSaveBalance = () => {
    const text = balance.trim()
    // La factura puede quedar en cero
    const val = text === '' || /^0+$/.test(text) ? 0 : parseMoney(text)
    if (val === null) { setInvalid(true); return }
    onUpdate(card.id, { current_balance: val })
    setEditing(false)
    setInvalid(false)
  }

  return (
    <article aria-label={`Tarjeta ${label}`} className="glass rounded-3xl p-6 relative overflow-hidden">
      {/* Luz ambiental del color de la tarjeta */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{ background: `radial-gradient(circle at top right, ${card.color}, transparent 65%)` }}
        aria-hidden="true"
      />

      <div className="relative flex items-center justify-between mb-4 gap-2">
        <div className="flex items-center gap-4 min-w-0">
          <span
            className="w-10 h-10 shrink-0 rounded-xl grid place-items-center border border-white/[0.12]"
            style={{ background: `${card.color}33`, color: card.color }}
            aria-hidden="true"
          >
            <CardIcon size={20} strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-xl font-semibold text-white truncate">{card.bank_name}</h3>
            {card.last_four && <p className="text-sm text-gray-400"><span aria-hidden="true">•••• </span><span className="sr-only">terminada en </span>{card.last_four}</p>}
          </div>
        </div>
        <div className="flex items-center shrink-0 -mr-2">
          <button type="button" onClick={() => onEdit(card)} className={iconButton} aria-label={`Editar tarjeta ${label}`}>
            <Pencil size={16} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onDelete(card)} className={`${iconButton} hover:text-rose-400`} aria-label={`Eliminar tarjeta ${label}`}>
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="relative mb-4">
        <div className="flex justify-between text-sm text-gray-400 mb-2">
          <span>Uso del cupo</span>
          <span className={isHigh ? 'text-rose-400 font-medium' : isMid ? 'text-amber-300' : 'text-gray-200'}>
            {Math.round(usePct)}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={`Uso del cupo de ${card.bank_name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(Math.round(usePct), 100)}
          className="w-full bg-white/[0.06] rounded-full h-2"
        >
          <div
            className="h-2 rounded-full transition-all"
            style={{
              width: `${Math.min(usePct, 100)}%`,
              backgroundColor: isHigh ? '#f43f5e' : isMid ? '#f59e0b' : card.color,
            }}
          />
        </div>
      </div>

      <dl className="relative grid grid-cols-2 gap-4 text-base">
        <div className="col-span-2 min-w-0">
          <dt className="text-sm text-gray-400 mb-1">Factura actual</dt>
          <dd>
            {editing ? (
              <div className="flex items-center gap-2">
                <AmountInput
                  value={balance}
                  onValueChange={(v) => { setBalance(v); setInvalid(false) }}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSaveBalance(); if (e.key === 'Escape') setEditing(false) }}
                  aria-label={`Factura actual de ${card.bank_name}`}
                  aria-invalid={invalid || undefined}
                  className={`w-full min-w-0 h-12 bg-white/[0.06] border rounded-2xl px-4 text-base text-white outline-none ${invalid ? 'border-accent-red' : 'border-accent-indigo'}`}
                  autoFocus
                />
                <button type="button" onClick={handleSaveBalance} aria-label="Guardar factura" className={`${iconButton} text-emerald-300`}><Check size={20} aria-hidden="true" /></button>
                <button type="button" onClick={() => { setEditing(false); setInvalid(false) }} aria-label="Cancelar" className={iconButton}><X size={20} aria-hidden="true" /></button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xl text-rose-400 font-semibold">{formatCOP(card.current_balance)}</span>
                <button
                  type="button"
                  onClick={() => { setBalance(toInputAmount(card.current_balance)); setEditing(true) }}
                  className={iconButton}
                  aria-label={`Actualizar factura de ${card.bank_name}`}
                >
                  <Pencil size={16} aria-hidden="true" />
                </button>
              </div>
            )}
            {invalid && <p role="alert" className="text-sm text-rose-400 mt-1">Monto inválido</p>}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-gray-400 mb-1">Disponible</dt>
          <dd className="text-emerald-300 font-semibold">{formatCOP(available)}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-400 mb-1">Cupo total</dt>
          <dd className="text-gray-200">{formatCOP(card.credit_limit)}</dd>
        </div>
        {days !== null && (
          <div>
            <dt className="text-sm text-gray-400 mb-1">Vence en</dt>
            <dd className={days <= 5 ? 'text-rose-400 font-medium' : 'text-gray-200'}>
              {days} día{days === 1 ? '' : 's'}
            </dd>
          </div>
        )}
      </dl>
    </article>
  )
}
