import { useLayoutEffect, useRef, type InputHTMLAttributes } from 'react'
import { currencyInfo, formatWhileTyping } from '@/lib/money'
import { editAmount } from '@/lib/amountTyping'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'inputMode' | 'type'> & {
  value: string
  onValueChange: (value: string) => void
}

/**
 * Campo de monto: pone los puntos de miles mientras se escribe (32000 → 32.000)
 * y deja el cursor donde estaba, aunque se escriba o borre en medio del número.
 * Lo pegado se muestra con formato solo si es un monto válido (ver editAmount).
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
        const inputType = (e.nativeEvent as InputEvent).inputType ?? ''
        const pasted = inputType.startsWith('insertFrom') // pegar o soltar
        const next = editAmount(el.value, el.selectionStart ?? el.value.length, pasted, undefined, inputType)
        if (next.value === value) {
          // El número no cambió (p. ej. se borró un punto de miles o se tecleó una letra):
          // React no vuelve a dibujar, así que se corrige el campo aquí mismo sin mover el cursor al final
          el.value = next.value
          el.setSelectionRange(next.caret, next.caret)
          return
        }
        caret.current = next.caret
        onValueChange(next.value)
      }}
    />
  )
}
