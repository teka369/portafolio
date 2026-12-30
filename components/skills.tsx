import { ArrowDown, ArrowUpRight, Braces, ChevronDown, Terminal } from 'lucide-react'
import { assistants, stack } from '@/content/skills'

function Mark({ mark, color }: { mark: string; color: string }) {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" color={color}>
      <use href={'/stack.svg#' + mark} />
    </svg>
  )
}

function Tools() {
  return (
    <dl className="stack-sheet glass">
      {stack.map(({ title, tools, more }) => (
        <div key={title}>
          <dt>{title}</dt>
          <dd>
            <ul>
              {tools.map((tool) => (
                <li key={tool.mark}>
                  <Mark {...tool} />
                  {tool.name}
                </li>
              ))}
            </ul>
            <span>{more}</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}

function Workflow() {
  return (
    <div className="workflow" id="ia">
      <div className="workflow-heading">
        <h3>
          Así trabajo con IA<span>.</span>
        </h3>
        <p>
          Diseño prompts con el contexto del proyecto, las restricciones y los criterios de
          aceptación. Después reviso los cambios y pruebo el resultado.
        </p>
      </div>
      <dl className="models">
        {assistants.map((tool) => (
          <div key={tool.mark}>
            <dt>
              <Mark {...tool} />
              {tool.name}
            </dt>
            <dd>{tool.task}</dd>
          </div>
        ))}
      </dl>
      <details className="prompt glass">
        <summary>
          <Terminal size={20} />
          <span>Ver un prompt de ejemplo</span>
          <ChevronDown size={18} />
        </summary>
        <div>
          <p className="mono">Ventika · Ventas sin conexión</p>
          <p>
            Una tienda registra una venta sin internet. Al volver la conexión, el servidor guarda la
            venta, pero la respuesta se pierde y la caja vuelve a enviarla.
          </p>
          <p>
            Revisá cómo se sincroniza esa venta desde Dexie hasta PostgreSQL. Identificá dónde
            podría duplicarse y proponé el cambio mínimo para evitarlo sin perder ventas pendientes.
            Antes de modificar código, explicá cómo lo comprobarías.
          </p>
          <p>
            Incluí una prueba con dos reintentos de la misma venta y otra con dos ventas distintas
            del mismo producto. En cada caso, verificá el inventario y el total de caja.
          </p>
        </div>
      </details>
    </div>
  )
}

export function Skills() {
  return (
    <section className="chapter skills" id="skills" aria-labelledby="skills-heading">
      <div className="wrap">
        <div className="stack-layout">
          <div className="stack-intro">
            <h2 className="section-label mono" id="skills-heading">
              <span>03</span>Habilidades
            </h2>
            <p className="headline">
              Mi stack<span>.</span>
            </p>
            <p>
              Trabajo con TypeScript desde la interfaz hasta el servidor. Uso inteligencia
              artificial para investigar, revisar código y automatizar tareas.
            </p>
            <div id="processor" aria-hidden="true" />
            <div className="stack-links">
              <a className="text-link" href="#ia">
                Cómo uso la IA <ArrowDown size={16} />
              </a>
              <a className="text-link" href="/api/projects" target="_blank" rel="noreferrer">
                <Braces size={17} /> API de proyectos <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
          <Tools />
        </div>
        <Workflow />
      </div>
    </section>
  )
}
