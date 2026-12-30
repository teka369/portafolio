import { profile } from '@/content/profile'

const invalid = () => Response.json({ error: 'Revisa los datos del mensaje.' }, { status: 400 })
const unavailable = () => Response.json({ error: 'Usa el enlace de correo directo.' }, { status: 503 })

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return invalid()
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) return new Response(null, { status: 403 })
  if (Number(request.headers.get('content-length')) > 16384) return invalid()
  const body = await request.json().catch(() => null)
  if (!body || body.empresa) return invalid()
  const read = (field: unknown) => (typeof field === 'string' ? field.trim() : '')
  const nombre = read(body.nombre),
    email = read(body.email),
    mensaje = read(body.mensaje)
  if (
    !nombre ||
    nombre.length > 80 ||
    /[\r\n]/.test(nombre) ||
    !mensaje ||
    mensaje.length > 2000 ||
    email.length > 180 ||
    !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)
  )
    return invalid()

  const key = process.env.RESEND_API_KEY
  if (!key) return unavailable()
  try {
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Portafolio <onboarding@resend.dev>',
        to: profile.email,
        reply_to: email,
        subject: 'Contacto del portafolio · ' + nombre,
        text: [nombre, email, '', mensaje].join('\n'),
      }),
    })
    if (result.ok && (await result.json()).id) return Response.json({ success: true })
    return unavailable()
  } catch {
    return Response.json({ error: 'No fue posible confirmar la entrega.' }, { status: 502 })
  }
}
