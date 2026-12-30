import Image from 'next/image'
import { ArrowUpRight, Braces, CodeXml, Database, Network, Server } from 'lucide-react'
import { profile, stack } from '@/content/profile'

const icons = [Server, Database, CodeXml, Network]

export function About() {
  return (
    <section className="chapter about" id="about" aria-labelledby="about-heading">
      <div className="wrap split">
        <figure className="portrait glass">
          <Image
            src="/juan-david.jpg"
            width={720}
            height={720}
            alt={profile.name}
            sizes="(max-width: 760px) 60vw, 36vw"
          />
          <figcaption className="mono">{profile.location}</figcaption>
        </figure>
        <div className="bio">
          <h2 className="section-label mono" id="about-heading">
            <span>02</span>Sobre mí
          </h2>
          <p className="headline">
            Juan David
            <br />
            Guarín Romero<span>.</span>
          </p>
          <p>
            Me gusta entender cómo funciona una aplicación por dentro. Cuando desarrollo para una tienda,
            por ejemplo, me pregunto qué pasa si pierde internet justo al registrar una venta.
          </p>
          <p>
            Preguntas como esa guían mi trabajo. Diseño los datos, escribo las reglas del backend y
            construyo la interfaz para que la persona que la usa pueda seguir con su día.
          </p>
          <a className="text-link" href="#contact">
            Trabajemos juntos <ArrowUpRight size={18} />
          </a>
        </div>
      </div>
    </section>
  )
}

export function Skills() {
  return (
    <section className="chapter skills" id="skills" aria-labelledby="skills-heading">
      <div className="wrap split">
        <div>
          <h2 className="section-label mono" id="skills-heading">
            <span>03</span>Habilidades
          </h2>
          <p className="headline">
            Mi stack<span>.</span>
          </p>
          <p>
            Trabajo principalmente con TypeScript, desde los servicios en Node.js hasta las interfaces en
            React.
          </p>
          <div id="processor" aria-hidden="true" />
          <a className="text-link" href="/api/projects" target="_blank" rel="noreferrer">
            <Braces size={19} /> Ver API de proyectos <ArrowUpRight size={16} />
          </a>
        </div>
        <dl className="toolkit glass">
          {stack.map(({ title, tools }, i) => {
            const Icon = icons[i]
            return (
              <div key={title}>
                <dt>
                  <Icon size={23} strokeWidth={1.5} />
                  {title}
                </dt>
                <dd>{tools}</dd>
              </div>
            )
          })}
        </dl>
      </div>
    </section>
  )
}
