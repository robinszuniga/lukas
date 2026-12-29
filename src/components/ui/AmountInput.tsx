import { useLayoutEffect, useRef, type InputHTMLAttributes } from 'react'
import { currencyInfo, formatWhileTyping } from '@/lib/money'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'inputMode' | 'type'> & {
  value: string
  onValueChange: (value: string) => void
}

/**
 * Campo de monto: pone los puntos de miles mientras se escribe (32000 → 32.000)
 * y deja el cursor donde estaba, aunque se escriba en medio del número.
 * En monedas con centavos solo limpia lo que no es número.
 */
export function AmountInput({ value, onValueChange, placeholder, ...rest }: Props) {
  const ref = useRef<HTMLInputElement>(null)
  const caret = useRef<number | null>(null)

  // Después de dibujar el texto con puntos, el cursor vuelve a su lugar
  useLayoutEffect(() => {
    const el = ref.current
    if (caret.current === null || !el || document.activeElement !== el) return
    el.setSelectionRange(caret.current, caret.current)
    caret.current = null
  })

  const decimals = currencyInfo().decimals
  // Un ejemplo escrito solo con cifras también se muestra con puntos: "450000" → "450.000"
  const shownPlaceholder = placeholder && /^\d+$/.test(placeholder) ? formatWhileTyping(placeholder) : placeholder

  return (
    <input
      autoComplete="off"
      {...rest}
      ref={ref}
      type="text"
      value={value}
      placeholder={shownPlaceholder}
      inputMode={decimals === 0 ? 'numeric' : 'decimal'}
      onChange={(e) => {
        const el = e.target
        const pos = el.selectionStart ?? el.value.length
        // Cuántas cifras había antes del cursor: después de formatear queda tras esa misma cifra
        const digitsBefore = el.value.slice(0, pos).replace(/[^\d]/g, '').length
        const next = formatWhileTyping(el.value)
        let i = 0
        for (let seen = 0; i < next.length && seen < digitsBefore; i++) {
          if (/\d/.test(next[i])) seen++
        }
        caret.current = i
        onValueChange(next)
      }}
    />
  )
}
