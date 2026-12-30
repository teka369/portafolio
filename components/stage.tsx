'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { runJourney } from '@/scene/controller'

const preference = 'jd-motion'

export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [motion, setMotion] = useState<'idle' | 'on' | 'off' | 'unsupported'>('idle')

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData
    function sync() {
      let disabled = reduced.matches || saveData
      try {
        disabled ||= localStorage.getItem(preference) === 'off'
      } catch {}
      setMotion(disabled ? 'off' : 'on')
    }
    sync()
    reduced.addEventListener('change', sync)
    return () => reduced.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const element = canvas.current
    if (!element || motion !== 'on') return
    let cancelled = false
    let release: (() => void) | undefined
    function fallback() {
      if (!cancelled) setMotion('unsupported')
    }
    const context = element.getContext('webgl2', {
      alpha: false,
      antialias: true,
      powerPreference: 'low-power',
    })
    if (!context) {
      queueMicrotask(fallback)
    } else {
      element.addEventListener('webglcontextlost', fallback)
      import('@/scene/world')
        .then(({ createWorld }) => {
          if (cancelled) return
          release = runJourney(element, createWorld(element, context), fallback)
        })
        .catch(fallback)
    }
    return () => {
      cancelled = true
      element.removeEventListener('webglcontextlost', fallback)
      release?.()
    }
  }, [motion])

  const enabled = motion === 'on'
  function toggle() {
    const next = enabled ? 'off' : 'on'
    setMotion(next)
    try {
      localStorage.setItem(preference, next)
    } catch {}
  }
  return (
    <>
      <div className="stage" aria-hidden="true">
        <div className="poster" />
        <canvas ref={canvas} />
        <div className="shade" />
      </div>
      {(enabled || motion === 'off') && (
        <button
          type="button"
          className="motion glass"
          onClick={toggle}
          aria-label={enabled ? 'Pausar animación 3D' : 'Activar animación 3D'}
          title={enabled ? 'Pausar animación 3D' : 'Activar animación 3D'}
        >
          {enabled ? <Pause fill="currentColor" size={15} /> : <Play fill="currentColor" size={15} />}
        </button>
      )}
    </>
  )
}
