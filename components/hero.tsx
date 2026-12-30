import { ArrowDown, ArrowUpRight, Globe2 } from 'lucide-react'
import { profile } from '@/content/profile'
import { GithubIcon } from './icons'

export function Hero() {
  return (
    <section id="hero" className="hero" aria-labelledby="name">
      <div className="hero-screen">
        <div className="wrap">
          <div className="identity">
            <p className="availability mono">
              <i />
              Disponible para trabajar
            </p>
            <h1 id="name">
              Juan David
              <br />
              Guarín<span>.</span>
            </h1>
            <p className="role">{profile.role}</p>
            <p className="intro">
              Construyo aplicaciones para colegios y comercios, con enfoque en backend, APIs y bases de
              datos.
            </p>
            <div className="actions">
              <a className="button primary" href="#projects">
                Ver proyectos <ArrowDown size={18} />
              </a>
              <a className="button glass" href={profile.github} rel="noreferrer" target="_blank">
                <GithubIcon /> GitHub <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>
        <div className="footnote wide">
          <span className="place mono">
            <Globe2 size={16} strokeWidth={1.5} />
            {profile.location}
          </span>
          <a className="scroll mono" href="#projects">
            <span aria-hidden="true" />
            Desliza para explorar
          </a>
        </div>
      </div>
    </section>
  )
}
