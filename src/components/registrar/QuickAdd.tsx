import { useId, useState } from 'react'
import { Check, CalendarDays } from 'lucide-react'
import { CATEGORIES } from '@/types'
import type { Category, TransactionType } from '@/types'
import { CategoryIcon } from '@/components/ui/CategoryIcon'
import { inputClass } from '@/components/ui/styles'
import { AmountInput } from '@/components/ui/AmountInput'
import { amountErrorMessage, currencyInfo, currencySymbol, formatMoney, parseMoney } from '@/lib/money'
import { today } from '@/lib/dates'
import { storageGet, storageSet } from '@/lib/storage'
import { useFeedback } from '@/components/ui/Feedback'
import { PaymentMethodField } from '@/components/ui/PaymentMethodField'
import { db } from '@/lib/db'

const LAST_METHOD_KEY = 'lukas_last_method'

/** Registro manual en dos toques: monto + categoría. Funciona sin internet. */
export function QuickAdd() {
  const { toast } = useFeedback()
  const id = useId()

  const [type, setType] = useState<TransactionType>('expense')
  const [amountText, setAmountText] = useState('')
  const [category, setCategory] = useState<Category | null>(null)
  const [method, setMethod] = useState<string | null>(() => storageGet(LAST_METHOD_KEY))
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(today())
  const [showDate, setShowDate] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const currency = currencyInfo()
  const amount = parseMoney(amountText)
  const isIncome = type === 'income'

  const reset = () => {
    setAmountText('')
    setCategory(null)
    setDescription('')
    setDate(today())
    setShowDate(false)
    setError(null)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (amount === null) { setError(amountErrorMessage()); return }
    if (!category) { setError('Elige una categoría'); return }
    setSaving(true)
    setError(null)
    const paymentMethod = method?.trim() || null
    try {
      const created = await db.createTransaction({
        amount,
        type,
        category,
        description: description.trim() || category,
        payment_method: paymentMethod,
        date: date || today(),
      })
      if (paymentMethod) storageSet(LAST_METHOD_KEY, paymentMethod)
      toast({
        message: `${isIncome ? 'Ingreso' : 'Gasto'} de ${formatMoney(amount)} en ${category} guardado`,
        actionLabel: 'Deshacer',
        onAction: async () => {
          await db.undoCreateTransaction(created.id)
          toast({ message: 'Registro deshecho' })
        },
      })
      reset()
    } catch (err) {
      setError((err as Error)?.message ?? 'No se pudo guardar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} noValidate className="space-y-4" aria-label="Registro rápido">
      <div role="group" aria-label="Tipo de movimiento" className="grid grid-cols-2 glass rounded-2xl p-1">
        <button
          type="button"
          aria-pressed={!isIncome}
          onClick={() => setType('expense')}
          className={`h-12 rounded-xl text-sm font-medium transition-colors ${!isIncome ? 'bg-accent-red/20 text-rose-300 ring-1 ring-inset ring-rose-400/40' : 'text-gray-400'}`}
        >
          Gasto
        </button>
        <button
          type="button"
          aria-pressed={isIncome}
          onClick={() => setType('income')}
          className={`h-12 rounded-xl text-sm font-medium transition-colors ${isIncome ? 'bg-accent-green/20 text-emerald-300 ring-1 ring-inset ring-emerald-400/40' : 'text-gray-400'}`}
        >
          Ingreso
        </button>
      </div>

      <div className="glass-strong focus-within:border-accent-indigo rounded-3xl px-6 py-4 transition-colors">
        <label htmlFor={`${id}-monto`} className="text-xs font-semibold text-gray-400 uppercase tracking-[0.08em]">
          Monto ({currency.code})
        </label>
        <div className="flex items-baseline gap-2 mt-1">
          <span className={`text-title font-semibold ${isIncome ? 'text-emerald-300' : 'text-white'}`} aria-hidden="true">{currencySymbol()}</span>
          <AmountInput
            id={`${id}-monto`}
            value={amountText}
            onValueChange={(v) => { setAmountText(v); setError(null) }}
            placeholder="0"
            aria-invalid={error && amount === null ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`flex-1 bg-transparent text-display font-bold tracking-tight rounded-xl outline-none placeholder-gray-450 min-w-0 ${isIncome ? 'text-emerald-300' : 'text-white'}`}
          />
        </div>
      </div>

      <div>
        <p id={`${id}-cat`} className="text-xs font-semibold text-gray-400 uppercase tracking-[0.08em] mb-2">Categoría</p>
        <div role="group" aria-labelledby={`${id}-cat`} className="grid grid-cols-3 gap-2">
          {CATEGORIES.map((c) => {
            const active = category === c
            return (
              <button
                key={c}
                type="button"
                aria-label={c}
                aria-pressed={active}
                onClick={() => { setCategory(c); setError(null) }}
                className={`flex flex-col items-center justify-center gap-1 h-16 rounded-2xl border text-xs leading-4 transition-colors min-w-0 ${
                  active
                    ? 'bg-indigo-500/20 border-indigo-400 text-white shadow-[0_0_16px_rgba(99,102,241,0.3)]'
                    : 'bg-white/[0.05] border-white/[0.10] text-gray-300 active:bg-white/[0.08]'
                }`}
              >
                <CategoryIcon category={c} size={20} className={active ? 'text-indigo-200' : 'text-gray-300'} />
                <span className="truncate w-full text-center px-1" aria-hidden="true">{c}</span>
              </button>
            )
          })}
        </div>
      </div>

      <PaymentMethodField
        value={method ?? ''}
        onChange={(v) => setMethod(v || null)}
        type={type}
        label={isIncome ? '¿A dónde llegó? (opcional)' : '¿Con qué pagaste? (opcional)'}
        labelClassName="text-xs font-semibold text-gray-400 uppercase tracking-[0.08em] mb-2"
      />

      <div className="flex gap-2">
        <label htmlFor={`${id}-desc`} className="sr-only">Descripción (opcional)</label>
        <input
          id={`${id}-desc`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descripción (opcional)"
          className={`${inputClass} flex-1`}
        />
        <button
          type="button"
          onClick={() => setShowDate((v) => !v)}
          aria-expanded={showDate}
          aria-controls={`${id}-fecha-zona`}
          aria-label={date !== today() ? `Fecha del movimiento: ${date}. Cambiar` : 'Usar otra fecha'}
          className={`w-12 h-12 shrink-0 inline-flex items-center justify-center rounded-2xl border bg-white/[0.06] ${date !== today() ? 'border-amber-400 text-amber-300' : 'border-bg-field text-gray-300'}`}
        >
          <CalendarDays size={20} aria-hidden="true" />
        </button>
      </div>
      <div id={`${id}-fecha-zona`}>
        {showDate && (
          <>
            <label htmlFor={`${id}-fecha`} className="text-sm text-gray-300 mb-2 block">Fecha del movimiento</label>
            <input
              id={`${id}-fecha`}
              type="date"
              value={date}
              max={today()}
              onChange={(e) => setDate(e.target.value || today())}
              className={inputClass}
            />
          </>
        )}
      </div>

      {error && <p id={`${id}-error`} role="alert" className="text-sm text-rose-400">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className={`w-full h-14 flex items-center justify-center gap-2 text-base font-semibold rounded-2xl transition-colors disabled:opacity-60 ${
          isIncome
            ? 'bg-emerald-400 text-black shadow-[0_8px_24px_rgba(52,211,153,0.30)]'
            : 'bg-indigo-600 text-white shadow-[0_8px_24px_rgba(79,70,229,0.35)]'
        }`}
      >
        <Check size={20} aria-hidden="true" />
        {saving ? 'Guardando…' : amount !== null ? `Guardar ${formatMoney(amount)}` : 'Guardar'}
      </button>
    </form>
  )
}
