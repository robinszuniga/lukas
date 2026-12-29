import { useId, type ReactNode } from 'react'

interface Props {
  checked: boolean
  onChange: (checked: boolean) => void
  label: ReactNode
  /** Explicación corta debajo de la etiqueta */
  description?: ReactNode
  disabled?: boolean
}

/**
 * Interruptor accesible (role="switch") con su etiqueta y descripción asociadas.
 * Toda la fila responde al toque, y el botón mide 48 px de alto aunque el riel se vea de 32.
 */
export function Switch({ checked, onChange, label, description, disabled }: Props) {
  const id = useId()
  return (
    <label className={`flex items-start justify-between gap-4 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
      <span className="min-w-0 pt-1">
        <span id={`${id}-label`} className="block text-base text-gray-100">{label}</span>
        {description && <span id={`${id}-desc`} className="block text-sm text-gray-400 mt-1">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={description ? `${id}-desc` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className="shrink-0 w-14 h-12 -my-2 flex items-center rounded-full disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <span
          aria-hidden="true"
          className={`relative w-14 h-8 rounded-full border transition-colors ${
            checked ? 'bg-indigo-600 border-indigo-400 shadow-[0_0_16px_rgba(99,102,241,0.4)]' : 'bg-white/[0.06] border-bg-field'
          }`}
        >
          <span
            className={`absolute top-1/2 -translate-y-1/2 left-1 w-6 h-6 rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : ''}`}
          />
        </span>
      </button>
    </label>
  )
}
