import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Settings, List, ChevronRight, CheckCircle2, BellRing, TrendingUp, ArrowUpRight, ArrowDownRight,
  ClipboardList, HandCoins, Handshake,
} from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { BudgetBar } from '@/components/budgets/BudgetBar'
import { ReminderButton, ReminderDialog, type ReminderState } from '@/components/reminders/ReminderDialog'
import { CategoryIcon, IconTile } from '@/components/ui/CategoryIcon'
import { useTransactions } from '@/hooks/useTransactions'
import { useInstallments } from '@/hooks/useInstallments'
import { useRecurring } from '@/hooks/useRecurring'
import { useCards, useDebts, useGoals } from '@/hooks/useLists'
import { useReminders } from '@/hooks/useReminders'
import { useInsights } from '@/hooks/useInsights'
import { useBudgetLines } from '@/hooks/useBudgetLines'
import { usePaymentActions } from '@/hooks/usePaymentActions'
import { usePrefs } from '@/hooks/usePrefs'
import { formatCOP } from '@/lib/currency'
import { currentMonth, daysInMonth, daysUntil, daysUntilBilling, formatShortDate, monthName, todayLabel } from '@/lib/dates'
import { daysToNextPayday } from '@/lib/paydays'
import { compareTotals, projectBalance, type Comparison } from '@/lib/insights'
import { dueLabel, kindLabel } from '@/lib/reminders'
import { cardClass, iconButton, sectionTitleClass } from '@/components/ui/styles'
import type { Debt, ReminderKind } from '@/types'

interface PendingItem {
  kind: ReminderKind
  id: number
  name: string
  amount: number
  /** Categoría del pago fijo (para su icono) */
  category?: string
  /** 'YYYY-MM-DD' */
  dueDate: string
  daysLeft: number
  /** Se descuenta del saldo libre (cuotas y fijos sí; deudas no) */
  counts: boolean
  debt?: Debt
}

function pendingIcon(item: PendingItem): ReactNode {
  if (item.kind === 'recurring') return <CategoryIcon category={item.category ?? 'Otro'} />
  if (item.kind === 'installment') return <ClipboardList size={20} strokeWidth={1.8} />
  return item.debt?.type === 'owed_to_me'
    ? <HandCoins size={20} strokeWidth={1.8} />
    : <Handshake size={20} strokeWidth={1.8} />
}

let measureCanvas: HTMLCanvasElement | null = null

/**
 * ¿El texto cabe a 48 px (text-display) en el ancho de su párrafo? Si no, se usa 32 (text-title):
 * los dos tamaños de la escala. Se mide con la fuente real y se repite al cargarla o al cambiar el ancho.
 */
function useFitsAt48(text: string, enabled: boolean) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [fits, setFits] = useState(true)

  useLayoutEffect(() => {
    const el = ref.current
    if (!enabled || !el) return
    let alive = true
    const check = () => {
      if (!alive) return
      measureCanvas ??= document.createElement('canvas')
      const ctx = measureCanvas.getContext('2d')
      if (!ctx) return
      ctx.font = `700 48px ${getComputedStyle(el).fontFamily}`
      // tracking-tight acerca las letras 0,025em cada una
      const width = ctx.measureText(text).width - 0.025 * 48 * text.length
      setFits(width <= el.clientWidth)
    }
    check()
    document.fonts?.ready.then(check).catch(() => {})
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null
    observer?.observe(el)
    return () => { alive = false; observer?.disconnect() }
  }, [text, enabled])

  return { ref, fits }
}

/** Variación frente al mismo tramo del mes anterior. */
function Delta({ comparison, upIsGood, prevLabel }: { comparison: Comparison | null; upIsGood: boolean; prevLabel: string }) {
  if (!comparison || comparison.pct === null) return null
  const { pct, direction } = comparison
  if (direction === 'same') {
    return <span className="text-xs text-gray-400">Sin cambio<span className="sr-only"> frente a {prevLabel}</span></span>
  }
  const good = direction === 'up' ? upIsGood : !upIsGood
  const Arrow = direction === 'up' ? ArrowUpRight : ArrowDownRight
  return (
    <span className={`h-6 px-2 inline-flex items-center gap-1 rounded-full text-xs font-semibold ${good ? 'text-emerald-300 bg-emerald-400/10' : 'text-amber-300 bg-amber-400/10'}`}>
      <Arrow size={12} strokeWidth={2.4} aria-hidden="true" />
      <span aria-hidden="true">{Math.abs(pct)} %</span>
      <span className="sr-only">{Math.abs(pct)} por ciento {direction === 'up' ? 'más' : 'menos'} que en {prevLabel}</span>
    </span>
  )
}

/** Encabezado de una tarjeta: título y enlace «Ver todo» con zona táctil de 48 px. */
function CardHeader({ id, title, to, linkLabel = 'Ver todo' }: { id: string; title: string; to: string; linkLabel?: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 id={id} className={sectionTitleClass}>{title}</h2>
      <Link to={to} className="inline-flex items-center gap-1 min-h-12 -my-3 -mr-2 px-2 text-sm text-indigo-200 whitespace-nowrap shrink-0">
        {linkLabel} <ChevronRight size={16} aria-hidden="true" />
      </Link>
    </div>
  )
}

export function Hoy() {
  const { summary, transactions, loading } = useTransactions()
  const { installments } = useInstallments()
  const { pending: pendingRecurring } = useRecurring()
  const { debts } = useDebts()
  const { cards } = useCards()
  const { goals } = useGoals()
  const reminders = useReminders()
  const insights = useInsights()
  const budget = useBudgetLines()
  const actions = usePaymentActions()
  const prefs = usePrefs()
  const [reminderTarget, setReminderTarget] = useState<PendingItem | null>(null)

  const now = new Date()
  const month = currentMonth(now)
  const todayDay = now.getDate()
  const endOfMonth = `${month}-${String(daysInMonth(month)).padStart(2, '0')}`

  // Pendientes del mes: fijos sin pagar, cuotas que vencen este mes y deudas con recordatorio activo
  const pendingItems: PendingItem[] = useMemo(() => {
    const items: PendingItem[] = []

    for (const r of pendingRecurring) {
      const day = Math.min(r.day, daysInMonth(month))
      items.push({
        kind: 'recurring', id: r.id, name: r.name, amount: r.amount, category: r.category,
        dueDate: `${month}-${String(day).padStart(2, '0')}`,
        daysLeft: day - todayDay,
        counts: true,
      })
    }

    for (const i of installments) {
      if (i.paid_months >= i.total_months || !i.next_due_date || i.next_due_date > endOfMonth) continue
      items.push({
        kind: 'installment', id: i.id, name: i.name, amount: i.monthly_amount,
        dueDate: i.next_due_date, daysLeft: daysUntil(i.next_due_date), counts: true,
      })
    }

    for (const d of debts) {
      if (d.paid === 1 || !d.due_date || !reminders.isActive('debt', d.id)) continue
      items.push({
        kind: 'debt', id: d.id, name: d.person, amount: d.amount,
        dueDate: d.due_date, daysLeft: daysUntil(d.due_date), counts: false, debt: d,
      })
    }

    return items.sort((a, b) => a.daysLeft - b.daysLeft)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingRecurring, installments, debts, reminders.active, month, todayDay, endOfMonth])

  const pendingTotal = pendingItems.filter((p) => p.counts).reduce((s, p) => s + p.amount, 0)
  const income = summary?.income ?? 0
  const expenses = summary?.expenses ?? 0
  const balance = income - expenses
  const free = balance - pendingTotal

  const days = daysToNextPayday(prefs.paydays, now)
  const perDay = days > 0 ? Math.floor(Math.max(free, 0) / days) : Math.max(free, 0)

  // Comparación con el mismo tramo del mes anterior y proyección
  const prevLabel = monthName(insights.previousMonth)
  const incomeDelta = compareTotals(insights.current.income, insights.previous.income)
  const expenseDelta = compareTotals(insights.current.expenses, insights.previous.expenses)
  const hasPrevious = insights.previous.income > 0 || insights.previous.expenses > 0

  const projection = projectBalance({
    hasIncome: income > 0,
    free,
    daysToPayday: days,
    windowSpend: insights.stats.total,
    windowCount: insights.stats.count,
    historyDays: insights.historyDays,
  })

  const reminderState = (item: PendingItem): ReminderState => {
    const setting = reminders.settingFor(item.kind, item.id)
    return {
      enabled: setting ? setting.enabled === 1 : prefs.remindersEnabled,
      active: reminders.isActive(item.kind, item.id),
      snoozed: reminders.isSnoozed(item.kind, item.id),
    }
  }

  const pay = (item: PendingItem) => {
    if (item.kind === 'recurring') return actions.postRecurring(item)
    if (item.kind === 'installment') return actions.payInstallment(item)
    if (item.debt) return actions.toggleDebt(item.debt)
  }

  const sortedCards = [...cards]
    .filter((c) => c.billing_day)
    .sort((a, b) => daysUntilBilling(a.billing_day!) - daysUntilBilling(b.billing_day!))

  const activeGoals = goals.filter((g) => g.saved_amount < g.target_amount)
  const recent = transactions.slice(0, 4)
  const activeCount = pendingItems.filter((p) => reminders.isActive(p.kind, p.id)).length
  const budgetPreview = budget.lines.slice(0, 3)

  // El número principal va a 48 px; solo si de verdad no cabe en la tarjeta baja a 32
  const freeText = formatCOP(free)
  const freeFit = useFitsAt48(freeText, !loading)
  const freeSize = freeFit.fits ? 'text-display' : 'text-title'

  return (
    <div className="px-4 pt-6">
      <Header
        title="Hoy"
        subtitle={todayLabel(now)}
        showMonth={false}
        right={
          <>
            <Link to="/historial" className={`${iconButton} glass`} aria-label="Historial de movimientos">
              <List size={20} aria-hidden="true" />
            </Link>
            <Link to="/ajustes" className={`${iconButton} glass`} aria-label="Ajustes">
              <Settings size={20} aria-hidden="true" />
            </Link>
          </>
        }
      />

      {/* ─── Número principal (capa 2: la única destacada) ─── */}
      <section aria-labelledby="hoy-libre" className="glass-strong rounded-3xl p-6 mb-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="hoy-libre" className="text-xs font-semibold uppercase tracking-[0.08em] text-gray-400">Libre hasta tu pago</h2>
          {days >= 0 && (
            <span className="h-6 px-4 inline-flex items-center rounded-full text-xs font-medium text-indigo-100 bg-indigo-500/20 border border-indigo-400/35 whitespace-nowrap">
              {days === 0 ? '¡Hoy es día de pago!' : `en ${days} día${days === 1 ? '' : 's'}`}
            </span>
          )}
        </div>
        {loading ? (
          <div className="h-14 w-56 bg-white/[0.06] rounded-2xl animate-pulse mt-2" aria-hidden="true" />
        ) : (
          <p ref={freeFit.ref} className={`mt-2 ${freeSize} font-bold tracking-tight whitespace-nowrap ${
            free >= 0 ? 'text-cyan-300 [text-shadow:0_0_32px_rgba(34,211,238,0.35)]' : 'text-rose-400'
          }`}>
            {freeText}
          </p>
        )}
        <p className="mt-2 text-base text-gray-200">
          {income === 0
            ? 'Registra tu ingreso del mes para ver cuánto te queda'
            : free < 0
              ? `Te faltan ${formatCOP(Math.abs(free))} para cubrir lo pendiente`
              : days > 0
                ? <>Puedes gastar <strong className="font-semibold text-white">~{formatCOP(perDay)} por día</strong></>
                : pendingTotal > 0
                  ? `Ya descontados ${formatCOP(pendingTotal)} de pendientes`
                  : 'Sin pendientes este mes'}
        </p>
        {/* Solo cuando la línea de arriba habla del gasto por día (si no, ya dice esto mismo) */}
        {income > 0 && free >= 0 && days > 0 && pendingTotal > 0 && (
          <p className="text-sm text-gray-400">Ya descontados {formatCOP(pendingTotal)} de pendientes</p>
        )}

        <div aria-hidden="true" className="h-px bg-white/10 my-4" />

        <dl className="space-y-2">
          <div className="flex items-center gap-2 min-h-6">
            <dt className="flex-1 text-sm text-gray-400">Ingresos</dt>
            <dd className="flex items-center gap-2">
              <Delta comparison={incomeDelta} upIsGood prevLabel={prevLabel} />
              <span className="text-base font-semibold text-emerald-300">{formatCOP(income)}</span>
            </dd>
          </div>
          <div className="flex items-center gap-2 min-h-6">
            <dt className="flex-1 text-sm text-gray-400">Gastos</dt>
            <dd className="flex items-center gap-2">
              <Delta comparison={expenseDelta} upIsGood={false} prevLabel={prevLabel} />
              <span className="text-base font-semibold text-white">{formatCOP(expenses)}</span>
            </dd>
          </div>
          <div className="flex items-center gap-2 min-h-6">
            <dt className="flex-1 text-sm text-gray-400">Pendiente</dt>
            <dd className="text-base font-semibold text-amber-300">{formatCOP(pendingTotal)}</dd>
          </div>
        </dl>
        {!insights.loading && (
          <p className="text-xs text-gray-400 mt-2">
            {hasPrevious
              ? `Las flechas comparan con ${prevLabel} hasta el día ${insights.day}.`
              : `Aún no hay movimientos de ${prevLabel} para comparar.`}
          </p>
        )}

        <div aria-hidden="true" className="h-px bg-white/10 my-4" />

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-gray-400 flex items-center gap-2">
            <TrendingUp size={14} aria-hidden="true" /> Proyección al día de pago
          </h3>
          {insights.loading || loading ? (
            <div className="h-6 w-32 bg-white/[0.06] rounded-lg animate-pulse mt-2" aria-hidden="true" />
          ) : projection.status === 'ok' ? (
            <>
              <p className={`mt-1 text-xl font-semibold ${projection.projected >= 0 ? 'text-gray-100' : 'text-rose-400'}`}>
                {formatCOP(projection.projected)}
              </p>
              <details className="text-sm text-gray-400">
                <summary className="cursor-pointer min-h-12 flex items-center text-indigo-200 w-fit">¿Cómo se calcula?</summary>
                <p className="pb-2">
                  Tu saldo libre de hoy ({formatCOP(free)}) menos tu gasto diario promedio de los últimos {projection.windowDays} días
                  ({formatCOP(projection.avgDaily)} al día, sin contar pagos fijos) por los {projection.daysToPayday} día{projection.daysToPayday === 1 ? '' : 's'} que
                  faltan para tu pago. Es una estimación y cambia cada vez que registras un movimiento.
                </p>
              </details>
            </>
          ) : (
            <p className="text-sm text-gray-400 mt-1">{projection.reason}</p>
          )}
        </div>
      </section>

      {/* ─── Pendientes y recordatorios ─── */}
      <section aria-labelledby="hoy-pendientes" className={`${cardClass} mb-4 space-y-4`}>
        <CardHeader id="hoy-pendientes" title="Pendientes del mes" to="/pagos" />
        {activeCount > 0 && (
          <p role="status" className="text-sm text-amber-300 flex items-center gap-2">
            <BellRing size={16} aria-hidden="true" />
            {activeCount === 1 ? '1 recordatorio activo' : `${activeCount} recordatorios activos`}
          </p>
        )}
        {pendingItems.length === 0 ? (
          <p className="text-base text-gray-300 flex items-center gap-2">
            <CheckCircle2 size={20} className="text-emerald-300" aria-hidden="true" /> Nada pendiente. ¡Bien!
          </p>
        ) : (
          <ul className="divide-y divide-bg-border">
            {pendingItems.map((item) => {
              const state = reminderState(item)
              const overdue = item.daysLeft < 0
              return (
                <li key={`${item.kind}-${item.id}`} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-4">
                    <IconTile>{pendingIcon(item)}</IconTile>
                    <div className="flex-1 min-w-0">
                      <p className="text-base text-gray-100 truncate">{item.name}</p>
                      <p className={`text-sm truncate ${overdue ? 'text-rose-400' : state.active ? 'text-amber-300' : 'text-gray-400'}`}>
                        {item.debt ? (item.debt.type === 'owed_to_me' ? 'Me debe' : 'Le debo') : kindLabel(item.kind)}
                        {' · '}{dueLabel(item.daysLeft)}
                        {state.snoozed ? ' · pospuesto' : ''}
                      </p>
                    </div>
                  </div>
                  {/* En pantallas angostas la fila no se sangra, para que el monto nunca se corte */}
                  <div className="flex items-center gap-2 min-[380px]:pl-14 mt-2">
                    <p className="flex-1 text-base font-semibold text-white whitespace-nowrap">{formatCOP(item.amount)}</p>
                    <ReminderButton name={item.name} state={state} onClick={() => setReminderTarget(item)} />
                    <button
                      type="button"
                      onClick={() => pay(item)}
                      aria-label={item.kind === 'debt' ? `Marcar como saldada la deuda de ${item.name}` : `Pagar ${item.name}`}
                      className="h-12 px-4 min-[380px]:px-6 rounded-2xl text-sm font-semibold text-emerald-300 bg-emerald-400/15 border border-emerald-400/40 active:bg-emerald-400/25 shrink-0"
                    >
                      {item.kind === 'debt' ? 'Saldar' : 'Pagar'}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
        {pendingItems.some((p) => !p.counts) && (
          <p className="text-xs text-gray-400">Las deudas aparecen como recordatorio; no se descuentan del saldo libre.</p>
        )}
      </section>

      {/* ─── Presupuestos ─── */}
      <section aria-labelledby="hoy-presupuestos" className={`${cardClass} mb-4 space-y-4`}>
        <CardHeader id="hoy-presupuestos" title="Presupuestos" to="/presupuestos" linkLabel={budget.lines.length > 0 ? 'Ver todo' : 'Crear'} />
        {budget.lines.length === 0 ? (
          <p className="text-sm text-gray-400">
            Pon un límite mensual por categoría y Lukas te avisa cuando te acerques.
          </p>
        ) : (
          <>
            {(budget.totals.over > 0 || budget.totals.near > 0) && (
              <p role="status" className="text-sm">
                {budget.totals.over > 0 && <span className="text-rose-400">{budget.totals.over} superado{budget.totals.over === 1 ? '' : 's'}</span>}
                {budget.totals.over > 0 && budget.totals.near > 0 && <span className="text-gray-400"> · </span>}
                {budget.totals.near > 0 && <span className="text-amber-300">{budget.totals.near} cerca del límite</span>}
              </p>
            )}
            <ul className="space-y-4">
              {budgetPreview.map((line) => (
                <li key={line.category}><BudgetBar line={line} compact /></li>
              ))}
            </ul>
            {budget.lines.length > budgetPreview.length && (
              <p className="text-xs text-gray-400">y {budget.lines.length - budgetPreview.length} más</p>
            )}
          </>
        )}
      </section>

      {/* ─── Tarjetas ─── */}
      {sortedCards.length > 0 && (
        <section aria-labelledby="hoy-tarjetas" className={`${cardClass} mb-4 space-y-4`}>
          <CardHeader id="hoy-tarjetas" title="Tarjetas" to="/tarjetas" />
          <ul className="divide-y divide-bg-border">
            {sortedCards.map((c) => {
              const d = daysUntilBilling(c.billing_day!)
              return (
                <li key={c.id} className="flex items-center gap-4 min-w-0 py-4 first:pt-0 last:pb-0">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ background: c.color, boxShadow: `0 0 12px ${c.color}` }} aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <p className="text-base text-gray-100 truncate">{c.bank_name}</p>
                    <p className={`text-sm ${d <= 5 ? 'text-rose-400' : 'text-gray-400'}`}>Vence en {d} día{d === 1 ? '' : 's'}</p>
                  </div>
                  <span className="text-base font-semibold text-white shrink-0">{formatCOP(c.current_balance)}</span>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {/* ─── Metas ─── */}
      {activeGoals.length > 0 && (
        <section aria-labelledby="hoy-metas" className={`${cardClass} mb-4 space-y-4`}>
          <CardHeader id="hoy-metas" title="Metas" to="/metas" />
          <ul className="space-y-4">
            {activeGoals.map((g) => {
              const pct = Math.min(100, Math.round((g.saved_amount / g.target_amount) * 100))
              return (
                <li key={g.id}>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-base text-gray-100 truncate min-w-0"><span aria-hidden="true">{g.emoji} </span>{g.name}</span>
                    <span className="text-sm text-gray-400 shrink-0">{pct} %</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`Avance de la meta ${g.name}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                    className="h-2 bg-white/[0.08] rounded-full overflow-hidden"
                  >
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-xs text-gray-400 mt-2">{formatCOP(g.saved_amount)} de {formatCOP(g.target_amount)}</p>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {/* ─── Últimos movimientos ─── */}
      <section aria-labelledby="hoy-movimientos" className={`${cardClass} mb-4 space-y-4`}>
        <CardHeader id="hoy-movimientos" title="Últimos movimientos" to="/historial" />
        {recent.length === 0 ? (
          <p className="text-sm text-gray-400">Aún no hay movimientos este mes.</p>
        ) : (
          <ul className="divide-y divide-bg-border">
            {recent.map((tx) => (
              <li key={tx.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                <IconTile tone={tx.type === 'income' ? 'income' : 'default'}><CategoryIcon category={tx.category} /></IconTile>
                <div className="flex-1 min-w-0">
                  <p className="text-base text-gray-100 truncate">{tx.description || tx.category}</p>
                  <p className="text-sm text-gray-400 truncate">{formatShortDate(tx.date)}{tx.payment_method ? ` · ${tx.payment_method}` : ''}</p>
                </div>
                <span className={`text-base font-semibold shrink-0 ${tx.type === 'income' ? 'text-emerald-300' : 'text-gray-100'}`}>
                  <span className="sr-only">{tx.type === 'income' ? 'Ingreso de ' : 'Gasto de '}</span>
                  <span aria-hidden="true">{tx.type === 'income' ? '+' : '−'}</span>{formatCOP(tx.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {reminderTarget && (
        <ReminderDialog
          kind={reminderTarget.kind}
          name={reminderTarget.name}
          dueDate={reminderTarget.dueDate}
          setting={reminders.settingFor(reminderTarget.kind, reminderTarget.id)}
          defaults={{ enabled: prefs.remindersEnabled, daysBefore: prefs.reminderDays }}
          onSave={(patch) => reminders.setReminder(reminderTarget.kind, reminderTarget.id, patch)}
          onClose={() => setReminderTarget(null)}
        />
      )}
    </div>
  )
}
