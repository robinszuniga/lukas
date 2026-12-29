import { describe, expect, it } from 'vitest'
import { editAmount } from './amountTyping'
import { parseMoney } from './money'

/** Simula teclear o pegar: `text` es lo que queda en el campo y `|` marca el cursor. */
function edit(text: string, opts: { pasted?: boolean; code?: string } = {}) {
  const caret = text.indexOf('|')
  const raw = text.replace('|', '')
  const r = editAmount(raw, caret, opts.pasted ?? false, opts.code)
  return r.value.slice(0, r.caret) + '|' + r.value.slice(r.caret)
}

describe('campo de monto: escribir', () => {
  it('pone los puntos de miles y deja el cursor tras la misma cifra', () => {
    expect(edit('32000|')).toBe('32.000|')
    expect(edit('31|2.000')).toBe('31|2.000')
    expect(edit('1|32.000')).toBe('1|32.000')
  })

  it('borrar un punto de miles no cambia el número y el cursor queda antes del punto', () => {
    // «32.|000» + Retroceso: el navegador deja «32|000»
    expect(edit('32|000')).toBe('32|.000')
  })

  it('Suprimir sobre un punto de miles salta el punto (antes se quedaba atascado ahí)', () => {
    // «32|.000» + Suprimir: el navegador deja «32|000»; el siguiente Suprimir debe borrar el 0
    expect(editAmount('32000', 2, false, undefined, 'deleteContentForward')).toEqual({ value: '32.000', caret: 3 })
  })

  it('un cero tecleado al inicio se descarta sin mover el cursor de sitio', () => {
    expect(edit('0|32.000')).toBe('|32.000')
    expect(edit('00|5')).toBe('|5')
  })

  it('una letra no se acepta y el cursor no salta al final', () => {
    expect(edit('32a|.000')).toBe('32|.000')
  })

  it('en monedas con centavos se pueden escribir los decimales (antes salía «1250.»)', () => {
    expect(edit('12.|', { code: 'USD' })).toBe('12.|')
    expect(edit('12.5|', { code: 'USD' })).toBe('12.5|')
    expect(edit('12.50|', { code: 'USD' })).toBe('12.50|')
    expect(edit('1x|2.50', { code: 'USD' })).toBe('1|2.50')
  })
})

describe('campo de monto: pegar', () => {
  it('un monto válido se muestra con formato', () => {
    expect(edit('$ 50.000,00|', { pasted: true })).toBe('50.000|')
    expect(edit('1,234,567|', { pasted: true })).toBe('1.234.567|')
    expect(edit('$ 1.234.567|', { pasted: true })).toBe('1.234.567|')
  })

  it('un texto que no es un monto válido se deja tal cual (no se adivina: «12,5» no se vuelve 1.250)', () => {
    for (const text of ['12,5', '12.5', '1.234.56']) {
      const out = edit(text + '|', { pasted: true }).replace('|', '')
      expect(out).toBe(text)
      expect(parseMoney(out)).toBeNull()
    }
  })

  it('en monedas con centavos se conserva el decimal', () => {
    expect(edit('$12.50|', { pasted: true, code: 'USD' })).toBe('12.50|')
  })
})
