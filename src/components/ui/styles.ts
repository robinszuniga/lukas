/**
 * Clases compartidas para que todos los formularios y botones se vean y se comporten igual.
 * Cuadrícula de 8: alturas de 48 px (zonas táctiles), radios de 16 y 24, rellenos de 16 y 24.
 */

export const inputClass =
  'w-full min-w-0 h-12 bg-white/[0.06] border border-bg-field rounded-2xl px-4 text-base text-white placeholder-gray-450 outline-none focus:border-accent-indigo transition-colors'

/** Botón de solo icono: área táctil de 48 px y color con contraste suficiente */
export const iconButton =
  'inline-flex items-center justify-center w-12 h-12 shrink-0 rounded-2xl text-gray-300 hover:text-white hover:bg-white/[0.06] transition-colors'

export const primaryButton =
  'flex-1 h-12 px-6 rounded-2xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_8px_24px_rgba(79,70,229,0.35)] transition-colors disabled:opacity-60 disabled:cursor-not-allowed'

export const secondaryButton =
  'flex-1 h-12 px-6 rounded-2xl text-sm font-medium text-gray-100 bg-white/[0.06] border border-white/[0.14] hover:border-white/30 transition-colors disabled:opacity-60 disabled:cursor-not-allowed'

export const dangerButton =
  'flex-1 h-12 px-6 rounded-2xl text-sm font-semibold bg-rose-700 hover:bg-rose-600 text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed'

/** Tarjeta de vidrio (capa 1) con su relleno */
export const cardClass = 'glass rounded-3xl p-6'

/** Título de una tarjeta o sección (20/28) */
export const sectionTitleClass = 'font-display text-xl font-semibold text-white'

/** Pestaña dentro de un grupo */
export function tabClass(active: boolean): string {
  return `shrink-0 h-10 px-4 rounded-xl text-sm font-medium transition-colors ${
    active ? 'bg-indigo-500/25 text-indigo-100 ring-1 ring-inset ring-indigo-400/40' : 'text-gray-400 hover:text-gray-200'
  }`
}
