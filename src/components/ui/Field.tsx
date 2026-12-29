import { useId, type ReactNode } from 'react'

export interface FieldControlProps {
  id: string
  'aria-describedby'?: string
  'aria-invalid'?: true
}

interface Props {
  label: ReactNode
  /** Ayuda corta debajo del campo */
  hint?: ReactNode
  /** Mensaje de error: se anuncia a lectores de pantalla y marca el campo como inválido */
  error?: string | null
  className?: string
  /** Recibe el id y los atributos que enlazan el campo con su etiqueta, ayuda y error */
  children: (control: FieldControlProps) => ReactNode
}

/** Campo de formulario con etiqueta asociada por código (no solo por cercanía visual). */
export function Field({ label, hint, error, className, children }: Props) {
  const id = useId()
  const hintId = `${id}-ayuda`
  const errorId = `${id}-error`
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm text-gray-300 mb-2 block">{label}</label>
      {children({ id, 'aria-describedby': describedBy, ...(error ? { 'aria-invalid': true as const } : {}) })}
      {hint && <p id={hintId} className="text-xs text-gray-400 mt-2">{hint}</p>}
      {error && <p id={errorId} role="alert" className="text-xs text-rose-400 mt-2">{error}</p>}
    </div>
  )
}

/** Error general de un formulario */
export function FormError({ message }: { message: string | null | undefined }) {
  if (!message) return null
  return (
    <p role="alert" className="text-sm text-rose-300 bg-accent-red/10 border border-accent-red/30 rounded-2xl px-4 py-2">
      {message}
    </p>
  )
}
