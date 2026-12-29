import type { ReactNode } from 'react'
import {
  ShoppingCart, Bus, Clapperboard, GraduationCap, Shirt, Cookie, HeartPulse, Zap, PiggyBank, Package,
  type LucideIcon,
} from 'lucide-react'
import type { Category } from '@/types'

/** Un icono de línea por categoría (antes eran emojis). */
const ICONS: Record<Category, LucideIcon> = {
  Alimentación: ShoppingCart,
  Transporte: Bus,
  Entretenimiento: Clapperboard,
  Educación: GraduationCap,
  Ropa: Shirt,
  Antojos: Cookie,
  Salud: HeartPulse,
  Servicios: Zap,
  Ahorro: PiggyBank,
  Otro: Package,
}

export function categoryIcon(category: string): LucideIcon {
  return ICONS[category as Category] ?? Package
}

/** Icono de la categoría, decorativo (el nombre siempre va escrito al lado). */
export function CategoryIcon({ category, size = 20, className }: { category: string; size?: number; className?: string }) {
  const Icon = categoryIcon(category)
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" className={className} />
}

const TONES = {
  default: 'text-indigo-200 bg-white/[0.06] border-white/[0.08]',
  income: 'text-emerald-300 bg-emerald-400/10 border-emerald-400/20',
} as const

/** Recuadro de 40 px que contiene un icono de una fila. */
export function IconTile({ children, tone = 'default' }: { children: ReactNode; tone?: keyof typeof TONES }) {
  return (
    <span aria-hidden="true" className={`w-10 h-10 shrink-0 rounded-xl border grid place-items-center ${TONES[tone]}`}>
      {children}
    </span>
  )
}
