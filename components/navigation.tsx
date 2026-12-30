'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { navigation } from '@/content/profile'
import { chapters, type Chapter } from '@/scene/journey'
import { Brand } from './icons'

export function Navigation() {
  const [active, setActive] = useState<Chapter>('hero')
  const [expanded, setExpanded] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (expanded)
      document.querySelector<HTMLAnchorElement>('#navigation a')?.focus({ preventScroll: true })
  }, [expanded])

  useEffect(() => {
    const sections = chapters.map((id) => document.getElementById(id)!)
    function sync() {
      const current = sections.findLast((s) => s.getBoundingClientRect().top <= innerHeight * 0.42)
      setActive((current?.id as Chapter) || 'hero')
      setExpanded(false)
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])

  return (
    <header
      className="site-header"
      data-current={active}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && expanded) {
          setExpanded(false)
          toggle.current?.focus()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false)
      }}
    >
      <div className="wide bar">
        <a
          href="#hero"
          className="brand"
          aria-label="Juan David Guarín, inicio"
          onClick={() => setExpanded(false)}
        >
          <Brand />
        </a>
        <nav className="glass" id="navigation" data-open={expanded} aria-label="Principal">
          {navigation.map(({ id, label }) => (
            <a
              key={id}
              href={'#' + id}
              aria-current={active === id ? 'location' : undefined}
              onClick={() => setExpanded(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <a className="button glass talk" href="#contact" onClick={() => setExpanded(false)}>
          Hablemos <ArrowUpRight size={18} />
        </a>
        <button
          aria-label={expanded ? 'Cerrar menú' : 'Abrir menú'}
          ref={toggle}
          className="glass menu"
          type="button"
          aria-controls="navigation"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  )
}
