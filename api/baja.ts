import type { VercelRequest, VercelResponse } from '@vercel/node'
import { cancelar, leer } from './_seguimiento.js'

/**
 * Link de "no quiero más correos" de los correos de seguimiento. Cancela los que faltan de esa
 * secuencia. Acepta GET (el link del pie) y POST (el botón de baja de Gmail, List-Unsubscribe).
 * Con un token inválido responde igual: no le dice a nadie qué tokens existen.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  await cancelar(leer(req.query.t))
  if (req.method === 'POST') return res.status(200).end()
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  return res.status(200).send(`<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Listo · Bakano</title></head>
<body style="margin:0;background:#f5f3ef;font-family:Arial,Helvetica,sans-serif;color:#191423;">
<div style="max-width:480px;margin:15vh auto 0;padding:0 20px;">
<h1 style="font-size:24px;">Listo, no te enviaremos más correos de seguimiento.</h1>
<p style="font-size:16px;line-height:1.6;">Si cambias de opinión, escríbenos a dquimi@bakano.ec.</p>
</div></body></html>`)
}
