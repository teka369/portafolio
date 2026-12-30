'use client'

import { useState, type FormEvent } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { profile } from '@/content/profile'
import { GithubIcon } from './icons'

function CopyAddress() {
  const [result, setResult] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setResult('Correo copiado')
    } catch {
      setResult('Selecciona el correo para copiarlo.')
    }
    window.setTimeout(() => setResult(''), 3500)
  }
  return (
    <div className="address">
      <a href={'mailto:' + profile.email}>{profile.email}</a>
      <button type="button" onClick={copy} aria-label="Copiar correo de Juan David">
        {result === 'Correo copiado' ? <Check size={18} /> : <Copy size={17} />}
      </button>
      <span role="status">{result}</span>
    </div>
  )
}

function Form({ configured }: { configured: boolean }) {
  const [state, setState] = useState<'ready' | 'sending' | 'sent' | 'compose' | 'failed'>('ready')
  const [draft, setDraft] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'sending') return
    const form = event.currentTarget
    const data = new FormData(form)
    const text = (key: string) => String(data.get(key) ?? '').trim()
    const nombre = text('nombre'),
      email = text('email'),
      mensaje = text('mensaje')
    if (!nombre || !mensaje) {
      const field = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(
        !nombre ? 'input[name=nombre]' : 'textarea',
      )
      field?.setCustomValidity('Escribe algo más que espacios.')
      field?.reportValidity()
      return
    }
    const url =
      'mailto:' +
      profile.email +
      '?subject=' +
      encodeURIComponent('Contacto de ' + nombre) +
      '&body=' +
      encodeURIComponent(mensaje + '\n\n' + nombre + '\n' + email)
    setDraft(url)
    if (!configured) {
      setState('compose')
      window.location.href = url
      return
    }
    setState('sending')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, email, mensaje, empresa: text('empresa') }),
        signal: AbortSignal.timeout(12000),
      })
      if (response.status === 503) {
        setState('compose')
        return
      }
      if (!response.ok || !(await response.json()).success) throw new Error()
      setState('sent')
      form.reset()
    } catch {
      setState('failed')
    }
  }
  return (
    <form
      className="contact-form glass"
      onSubmit={submit}
      onInput={(e) => {
        const field = e.target as HTMLInputElement
        field.setCustomValidity('')
        if (state !== 'sending') setState('ready')
      }}
      method="post"
      action="/api/contact"
    >
      <label>
        Nombre
        <input name="nombre" autoComplete="name" required maxLength={80} placeholder="Tu nombre" />
      </label>
      <label>
        Correo
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          maxLength={180}
          placeholder="tu@empresa.com"
        />
      </label>
      <label className="trap" aria-hidden="true">
        Empresa
        <input name="empresa" tabIndex={-1} autoComplete="off" />
      </label>
      <label>
        Mensaje
        <textarea
          name="mensaje"
          required
          maxLength={2000}
          rows={4}
          placeholder="Cuéntame sobre el proyecto o la vacante"
        />
      </label>
      <div role="status">
        {!configured &&
          state === 'ready' &&
          'Se abrirá tu aplicación de correo para revisar y enviar el mensaje.'}
        {state === 'sent' && 'Mensaje enviado. ¡Gracias por escribirme!'}
        {state === 'failed' && (
          <>
            No se pudo confirmar el envío. <a href={draft}>Usar mi correo</a>
          </>
        )}
        {state === 'compose' && 'Tu mensaje está listo. Termina el envío desde tu aplicación de correo.'}
      </div>
      {state === 'compose' ? (
        <a href={draft} className="button primary">
          <Mail size={18} /> Abrir mi correo
        </a>
      ) : (
        <button className="button primary" disabled={state === 'sending'}>
          {state === 'sending' ? 'Enviando…' : configured ? 'Enviar mensaje' : 'Preparar correo'}{' '}
          <ArrowUpRight size={18} />
        </button>
      )}
    </form>
  )
}

export function Contact({ configured }: { configured: boolean }) {
  return (
    <section className="chapter contact" id="contact" aria-labelledby="contact-heading">
      <div className="wrap split">
        <div>
          <h2 className="section-label mono" id="contact-heading">
            <span>04</span>Contacto
          </h2>
          <p className="headline">
            Hablemos<span>.</span>
          </p>
          <p>
            Estoy abierto a oportunidades de desarrollo full stack y backend, en Medellín o en remoto.
          </p>
          <CopyAddress />
          <a className="text-link" href={profile.github} target="_blank" rel="noreferrer">
            <GithubIcon /> GitHub <ArrowUpRight size={16} />
          </a>
        </div>
        <Form configured={configured} />
      </div>
      <footer className="wrap">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <a href="#hero">
          Volver arriba <ArrowUp size={16} />
        </a>
      </footer>
    </section>
  )
}
