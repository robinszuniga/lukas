import { NavLink } from 'react-router-dom'
import { Home, PlusCircle, Layers, CreditCard } from 'lucide-react'

const links = [
  { to: '/', icon: Home, label: 'Hoy' },
  { to: '/registrar', icon: PlusCircle, label: 'Registrar' },
  { to: '/pagos', icon: Layers, label: 'Pagos' },
  { to: '/tarjetas', icon: CreditCard, label: 'Tarjetas' },
]

/** Barra de vidrio (capa 3): desenfoca lo que pasa por detrás al desplazarse. */
export function BottomNav() {
  return (
    <nav
      aria-label="Secciones principales"
      className="fixed bottom-0 left-0 right-0 z-50 glass-bar border-t border-white/[0.08]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="grid grid-cols-4 h-[72px] max-w-lg mx-auto px-4">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 min-w-0 transition-colors ${
                isActive ? 'text-indigo-200' : 'text-gray-400 active:text-gray-200'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`h-8 px-4 grid place-items-center rounded-2xl transition-colors ${
                    isActive ? 'bg-indigo-500/25 shadow-[0_0_16px_rgba(99,102,241,0.35)]' : ''
                  }`}
                >
                  <Icon size={22} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span className={`text-xs truncate ${isActive ? 'font-semibold' : 'font-medium'}`}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
