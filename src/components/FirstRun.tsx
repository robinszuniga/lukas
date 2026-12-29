import { useRef, useState } from 'react'
import { Upload, Sparkles, Wallet } from 'lucide-react'
import { importBackupFile } from '@/lib/backup'
import { describeCounts, sanitizeBackup } from '@/lib/backupFormat'
import { storageSet } from '@/lib/storage'
import { primaryButton, secondaryButton } from '@/components/ui/styles'
// Imagen a pantalla completa de la bienvenida. Para usar otra, reemplaza este archivo.
import fondo from '@/assets/bienvenida.webp'

export const FIRST_RUN_KEY = 'lukas_first_run_done'

interface Props {
  onDone: () => void
}

/** Pantalla de bienvenida: importar el respaldo del Lukas anterior o empezar de cero. */
export function FirstRun({ onDone }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      // Aquí la base está vacía: no hay nada que sobrescribir, por eso no se pide confirmación.
      const data = await importBackupFile(file)
      storageSet(FIRST_RUN_KEY, '1')
      setDone(`Listo. Se importaron ${describeCounts(sanitizeBackup(data).summary.counts)}.`)
      setTimeout(() => window.location.reload(), 1200)
    } catch (err) {
      setError((err as Error)?.message ?? 'No se pudo importar el archivo')
      setBusy(false)
    }
  }

  return (
    <main className="relative min-h-[100dvh] overflow-hidden bg-bg-base text-white">
      {/* Imagen a pantalla completa y, encima, un oscurecido abajo para que el texto se lea */}
      <img src={fondo} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-b from-transparent via-bg-base/75 to-bg-base/95"
      />

      <div
        className="relative min-h-[100dvh] max-w-md mx-auto flex flex-col justify-end gap-6 px-4"
        style={{ paddingTop: 'max(1.5rem, env(safe-area-inset-top, 0px))', paddingBottom: 'max(2rem, env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="px-2 space-y-4">
          <div className="w-16 h-16 rounded-[20px] grid place-items-center bg-gradient-to-br from-indigo-500/85 to-cyan-400/70 border border-white/25 shadow-[0_12px_32px_rgba(79,70,229,0.45)]" aria-hidden="true">
            <Wallet size={32} strokeWidth={1.8} />
          </div>
          <h1 className="font-display text-display font-bold tracking-tight">Lukas</h1>
          <p className="text-xl text-gray-200 max-w-[18rem]">Tus finanzas del día a día, sin enredos.</p>
        </div>

        <section aria-label="Cómo empezar" className="glass-sheet rounded-3xl p-6 space-y-4">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className={`${primaryButton} w-full h-14 text-base inline-flex items-center justify-center gap-2`}
          >
            <Upload size={20} aria-hidden="true" />
            {busy ? 'Importando…' : 'Importar respaldo de Lukas'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleFile}
            aria-label="Archivo de respaldo de Lukas"
            tabIndex={-1}
          />

          <button
            type="button"
            onClick={onDone}
            disabled={busy}
            className={`${secondaryButton} w-full h-14 text-base inline-flex items-center justify-center gap-2`}
          >
            <Sparkles size={20} aria-hidden="true" />
            Empezar de cero
          </button>

          {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
          {done && <p role="status" className="text-sm text-emerald-300">{done}</p>}

          <p className="text-sm text-gray-300">
            En el Lukas anterior: Ajustes → Respaldo de datos → Exportar. Guarda el archivo y ábrelo aquí.
          </p>
        </section>
      </div>
    </main>
  )
}
