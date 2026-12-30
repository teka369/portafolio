'use client'

import { useEffect, useRef } from 'react'
import { ArrowDownRight, ChevronDown } from 'lucide-react'
import { ease } from '@/scene/journey'

const greetings = [
  { at: 0.164, words: 'Hola', mark: '.' },
  { at: 0.34, words: '¿Cómo te va', mark: '?' },
  { at: 0.52, words: '¿Listo para conocerme', mark: '?' },
  { at: 0.7, words: 'Vamos a entrar', mark: '.' },
]

export function Welcome() {
  const host = useRef<HTMLDivElement>(null)
  const advance = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const container = host.current!
    const lines = container.querySelectorAll<HTMLElement>('.greeting')
    const button = advance.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let length = 0
    let previous = -1
    function paint() {
      frame = 0
      const t = length ? Math.min(1, Math.max(0, window.scrollY / length)) : 1
      if (t === previous) return
      previous = t
      const playing = t < 0.946
      if (container.dataset.playing !== String(playing)) container.dataset.playing = String(playing)
      if (!playing) return
      container.style.setProperty('--travel', String(t))
      container.style.setProperty('--fade', String(1 - ease(0.805, 0.944, t)))
      container.style.setProperty('--still-shade', String(ease(0.01, 0.11, t) * 0.8))
      lines.forEach((line, index) => {
        const offset = t - greetings[index].at
        const amount = 1 - ease(0.044, 0.094, Math.abs(offset))
        line.style.opacity = String(amount)
        line.style.transform = amount
          ? 'translateY(' + -offset * 124 + '%) scale(' + (1 + offset * 0.82) + ')'
          : ''
      })
      const step = greetings.findLastIndex(({ at }) => t >= at - 0.067) + 1
      if (button.dataset.step !== String(step)) button.dataset.step = String(step)
    }
    function scroll() {
      if (!frame && (previous < 1 || window.scrollY < length)) frame = requestAnimationFrame(paint)
    }
    function measure() {
      length = container.offsetHeight
      paint()
    }
    function next() {
      const target = greetings.find(({ at }) => at * length > window.scrollY + length * 0.056)
      window.scrollTo({ top: (target?.at ?? 1) * length, behavior: 'smooth' })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    reduced.addEventListener('change', measure)
    window.addEventListener('scroll', scroll, { passive: true })
    button.addEventListener('click', next)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      reduced.removeEventListener('change', measure)
      window.removeEventListener('scroll', scroll)
      button.removeEventListener('click', next)
    }
  }, [])

  return (
    <div className="welcome" id="welcome" ref={host} data-playing="true">
      <div className="welcome-screen">
        <div className="welcome-art" aria-hidden="true" />
        <div className="welcome-bar wide">
          <svg
            width="30"
            height="38"
            viewBox="0 0 30 38"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path d="M15 1 26 18 15 37 4 18Z M4 18 15 22 26 18 M15 1V37 M4 18 15 14 26 18" />
            <ellipse cx="15" cy="19" rx="14.6" ry="5" transform="rotate(-27 15 19)" opacity=".65" />
          </svg>
          <a className="button glass" href="#hero">
            Saltar intro <ArrowDownRight size={17} />
          </a>
        </div>
        <div className="greetings" aria-hidden="true">
          {greetings.map(({ words, mark }) => (
            <p key={words} className="greeting">
              {words}
              <span>{mark}</span>
            </p>
          ))}
        </div>
        <button
          className="advance"
          type="button"
          ref={advance}
          data-step="0"
          aria-label="Avanzar en la introducción"
        >
          <span className="waypoints" aria-hidden="true">
            <i />
          </span>
          <span className="mono">Desliza para explorar</span>
          <ChevronDown size={19} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
