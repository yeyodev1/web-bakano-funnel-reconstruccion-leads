/**
 * Copia al Modo CRM de Metrics cada lead que la página manda a un webhook de GoHighLevel.
 *
 * Hasta el corte de GHL (31/12) GHL sigue siendo el que vale (sus workflows disparan los mensajes);
 * esto solo deja una copia en Metrics para que el CRM propio tenga los leads desde ya. Nunca
 * cambia ni demora el envío original y, si Metrics falla, no pasa nada. En el corte se cambian los
 * webhooks por este endpoint y se borra este archivo.
 *
 * La clave de leads es pública a propósito (como la URL del webhook de GHL): solo crea contactos.
 */
const ENDPOINT = 'https://ads-bakano-clients-backapp.vercel.app/v1/crm/leads/lk_ODgTFd5tAJ9noIJBdyGbtE9D'
const GHL = 'https://services.leadconnectorhq.com/hooks/'

type Cuerpo = Record<string, unknown>

/** Lleva el cuerpo que va a GHL a la forma que entiende Metrics (o null si no es un lead). */
export function aMetrics(cuerpo: Cuerpo, fuente: string): Cuerpo | null {
  const telefono = cuerpo.telefono ?? cuerpo.phone
  const email = cuerpo.email ?? cuerpo.correo
  if (!telefono && !email) return null // visitas y etapas sin datos: no son leads
  const { tags, etiquetas, notes, notas, nota, ...resto } = cuerpo
  const lista = (v: unknown) =>
    Array.isArray(v) ? v.map(String) : typeof v === 'string' ? v.split(',') : []
  const resumen = [notes, notas, nota].find((x) => typeof x === 'string' && x.trim())
  const mensaje = cuerpo.mensaje ?? cuerpo.message
  return {
    ...resto,
    fuente: String(cuerpo.source ?? cuerpo.fuente ?? fuente),
    etiquetas: [...lista(tags), ...lista(etiquetas)].map((t) => t.trim()).filter(Boolean),
    mensaje: [resumen, mensaje && `Mensaje: ${mensaje}`].filter(Boolean).join('\n\n') || undefined,
  }
}

export function espejarLeadsEnMetrics(fuente: string) {
  if (typeof window === 'undefined' || typeof window.fetch !== 'function') return
  const original = window.fetch.bind(window)
  window.fetch = (entrada: RequestInfo | URL, init?: RequestInit) => {
    try {
      const url = typeof entrada === 'string' ? entrada : entrada instanceof URL ? entrada.href : entrada.url
      if (url.startsWith(GHL) && typeof init?.body === 'string') {
        const cuerpo = aMetrics(JSON.parse(init.body) as Cuerpo, fuente)
        if (cuerpo) {
          original(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cuerpo),
            keepalive: true,
          }).catch(() => {})
        }
      }
    } catch {
      // Nunca tumbar el envío a GHL por la copia.
    }
    return original(entrada, init)
  }
}
