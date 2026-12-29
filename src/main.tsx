import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { db } from './lib/db'
import { applyGlass } from './lib/prefs'
import './index.css'

// Antes de dibujar nada: con «Efecto vidrio» apagado la app arranca ya con superficies sólidas
applyGlass()

function showFatal() {
  const root = document.getElementById('root')!
  // Mensaje fijo: no se muestran detalles técnicos ni datos en pantalla
  root.innerHTML = `
    <div role="alert" style="min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#e5e7eb;font-family:'Inter Variable',system-ui,sans-serif">
      <div>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fda4af" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="margin:0 auto 16px;display:block"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>
        <p style="margin:0 0 8px;font-size:20px;line-height:28px;font-weight:600">Lukas no pudo abrir tus datos</p>
        <p style="margin:0;font-size:14px;line-height:20px;color:#9ca3af">Cierra la app y vuelve a abrirla. Si sigue igual, revisa que el navegador no esté en modo incógnito y que tenga espacio disponible.</p>
      </div>
    </div>`
}

async function bootstrap() {
  await db.init()

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
}

bootstrap().catch((err) => {
  // Solo el tipo de error: nunca datos financieros ni claves
  console.error('Lukas: fallo al iniciar —', (err as Error)?.name ?? 'Error')
  showFatal()
})
