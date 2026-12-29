import { useId, type ReactNode } from 'react'

interface Props {
  checked: boolean
  onChange: (checked: boolean) => void
  label: ReactNode
  /** Explicación corta debajo de la etiqueta */
  description?: ReactNode
  disabled?: boolean
}

/** Interruptor accesible (role="switch") con su etiqueta y descripción asociadas. */
export function Switch({ checked, onChange, label, description, disabled }: Props) {
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p id={`${id}-label`} className="text-base text-gray-100">{label}</p>
        {description && <p id={`${id}-desc`} className="text-sm text-gray-400 mt-1">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={description ? `${id}-desc` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 w-14 h-8 rounded-full border transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
          checked ? 'bg-indigo-600 border-indigo-400 shadow-[0_0_16px_rgba(99,102,241,0.4)]' : 'bg-white/[0.06] border-bg-field'
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-1/2 -translate-y-1/2 left-1 w-6 h-6 rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : ''}`}
        />
      </button>
    </div>
  )
}
