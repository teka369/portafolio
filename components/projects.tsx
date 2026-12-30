'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from 'lucide-react'
import { projects, type Project } from '@/content/projects'
import { GithubIcon } from './icons'

function Links({ project }: { project: Project }) {
  return (
    <>
      {project.website && (
        <a className="text-link" href={project.website} target="_blank" rel="noreferrer">
          Visitar sitio <ArrowUpRight size={17} />
        </a>
      )}
      {project.source && (
        <a className="text-link" href={project.source} target="_blank" rel="noreferrer">
          <GithubIcon />
          Código
        </a>
      )}
    </>
  )
}

function Screen({ project, full = false }: { project: Project; full?: boolean }) {
  if (project.id === 'ventika' && !full) {
    return (
      <span className="ventika-art">
        <span className="device">
          <Image
            src="/proyectos/ventika-mobile.webp"
            alt="Inicio de sesión en Ventika"
            width={393}
            height={835}
          />
        </span>
        <span className="device">
          <Image
            src="/proyectos/ventika-client.webp"
            alt="Portal de clientes de Ventika"
            width={393}
            height={835}
          />
        </span>
      </span>
    )
  }
  return (
    <span className={'screen ' + project.id}>
      <Image
        src={project.image}
        alt={project.alt}
        fill
        sizes={full ? '(max-width: 900px) 95vw, 850px' : '(max-width: 760px) 90vw, 52vw'}
      />
    </span>
  )
}

function ProjectCase({ project }: { project: Project }) {
  const detail = useRef<HTMLDialogElement>(null)
  function open() {
    detail.current?.showModal()
    detail.current?.scrollTo({ top: 0, behavior: 'instant' })
  }
  return (
    <article className="project" aria-label={project.name}>
      <div className="project-title">
        <p className="mono">{project.field}</p>
        <h3>{project.name}</h3>
      </div>
      <button
        type="button"
        className="display glass"
        onClick={open}
        aria-label={'Ampliar y ver caso de ' + project.name}
      >
        <Screen project={project} />
        <span className="enlarge glass">
          <Expand size={18} />
        </span>
      </button>
      <div className="project-info">
        <p>{project.summary}</p>
        <ul className="tags" aria-label="Tecnologías">
          {project.tools.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <div className="actions">
          <button type="button" className="button primary" onClick={open}>
            Ver caso <ArrowUpRight size={17} />
          </button>
          <Links project={project} />
        </div>
      </div>
      <dialog
        ref={detail}
        aria-labelledby={'case-' + project.id}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close()
        }}
      >
        <div className="case-content">
          <button
            className="close glass"
            type="button"
            aria-label="Cerrar caso"
            onClick={() => detail.current?.close()}
          >
            <X size={20} />
          </button>
          <div className="case-text">
            <h2 id={'case-' + project.id}>{project.name}</h2>
            <p>{project.challenge}</p>
            <Screen project={project} full />
            <h3>Decisiones de desarrollo</h3>
            <ul>
              {project.decisions.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <div className="actions">
              <Links project={project} />
            </div>
          </div>
        </div>
      </dialog>
    </article>
  )
}

export function Projects() {
  const [index, setIndex] = useState(0)
  const length = projects.length
  const touch = useRef<{ x: number; y: number } | null>(null)
  function step(n: number) {
    setIndex((i) => (i + n + length) % length)
  }
  return (
    <section className="chapter projects" id="projects" aria-labelledby="projects-heading">
      <div className="wrap">
        <div className="chapter-row">
          <h2 id="projects-heading" className="section-label mono">
            <span>01</span>Proyectos
          </h2>
          <div className="stepper">
            <span className="mono" aria-live="polite">
              0{index + 1} <span>/ 0{length}</span>
            </span>
            <button
              type="button"
              className="glass"
              aria-label="Proyecto anterior"
              onClick={() => step(-1)}
            >
              <ArrowLeft size={19} />
            </button>
            <button
              type="button"
              className="glass"
              aria-label="Proyecto siguiente"
              onClick={() => step(1)}
            >
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
        <div
          aria-live="polite"
          onTouchStart={(e) => {
            const point = e.touches[0]
            touch.current = e.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null
          }}
          onTouchEnd={(e) => {
            if (!touch.current || document.querySelector('dialog[open]')) return
            const dx = e.changedTouches[0].clientX - touch.current.x
            const dy = e.changedTouches[0].clientY - touch.current.y
            if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 2) step(dx > 0 ? -1 : 1)
            touch.current = null
          }}
        >
          {projects.map((project, i) => (
            <div key={project.id} className="case-slide" data-chosen={i === index}>
              <ProjectCase project={project} />
            </div>
          ))}
        </div>
        <div className="project-list" role="group" aria-label="Elegir proyecto">
          {projects.map((p, i) => (
            <button type="button" key={p.id} aria-pressed={i === index} onClick={() => setIndex(i)}>
              <span className="mono">0{i + 1}</span>
              {p.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
