import { currencyInfo, formatWhileTyping, parseMoney, toInputAmount } from './money'

export interface AmountEdit {
  /** Texto que debe mostrar el campo */
  value: string
  /** Dónde debe quedar el cursor */
  caret: number
}

/**
 * Qué mostrar en un campo de monto después de que la persona escribe o pega.
 * Función pura (la usa AmountInput y se prueba sin navegador).
 *
 * - Al escribir: puntos de miles en monedas sin centavos (32000 → 32.000) y el cursor
 *   queda tras la misma cifra en la que estaba, aunque se escriba o borre en medio.
 *   Borrar hacia atrás un punto deja el cursor antes del punto; hacia adelante, después.
 * - Al pegar: si el texto es un monto válido se muestra con formato ("$ 50.000,00" → "50.000");
 *   si no, se deja tal cual para que al guardar salga «Monto inválido».
 *   Nunca se adivina: "12,5" no se vuelve 1.250.
 *
 * @param raw       lo que quedó en el campo tras la tecla o el pegado
 * @param caret     posición del cursor en `raw`
 * @param inputType el `inputType` del evento (p. ej. 'deleteContentForward' para Suprimir)
 */
export function editAmount(raw: string, caret: number, pasted: boolean, code?: string, inputType = ''): AmountEdit {
  const info = currencyInfo(code)

  if (pasted) {
    const parsed = parseMoney(raw, info.code)
    if (parsed === null) return { value: raw, caret }
    const value = toInputAmount(parsed, info.code)
    return { value, caret: value.length }
  }

  const value = formatWhileTyping(raw, info.code)
  // Nada que corregir (en monedas con centavos es lo normal): el cursor se queda donde está
  if (value === raw) return { value, caret }

  // Caracteres que sobreviven al formato: sin centavos solo cifras (los puntos los pone el
  // formato); con centavos también el separador decimal. El signo menos siempre.
  const kept = info.decimals === 0 ? /[\d-]/ : /[\d.,-]/
  let before = Array.from(raw.slice(0, caret)).filter((ch) => kept.test(ch)).length

  // Los ceros a la izquierda desaparecen al dar formato ("032000" → "32.000"):
  // los que estaban antes del cursor no cuentan
  if (info.decimals === 0) {
    const digits = raw.replace(/[^\d]/g, '')
    const leadingZeros = digits.length - digits.replace(/^0+(?=\d)/, '').length
    before = Math.max(0, before - Math.min(leadingZeros, before))
  }

  let i = 0
  for (let seen = 0; i < value.length && seen < before; i++) {
    if (kept.test(value[i])) seen++
  }
  // Suprimir sobre un punto de miles: el cursor pasa al otro lado del punto
  // (si no, el siguiente Suprimir vuelve a toparse con el mismo punto)
  if (inputType === 'deleteContentForward' && i < value.length && !kept.test(value[i])) i++
  return { value, caret: i }
}
