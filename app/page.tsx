import { Welcome } from '@/components/welcome'
import { Navigation } from '@/components/navigation'
import { Hero } from '@/components/hero'
import { Stage } from '@/components/stage'
import { Projects } from '@/components/projects'
import { About } from '@/components/profile'
import { Skills } from '@/components/skills'
import { Contact } from '@/components/contact'

export default function Home() {
  return (
    <>
      <a href="#projects" className="skip">
        Saltar a proyectos
      </a>
      <Navigation />
      <main id="entrada">
        <Stage />
        <Welcome />
        <Hero />
        <Projects />
        <About />
        <Skills />
        <Contact configured={Boolean(process.env.RESEND_API_KEY)} />
      </main>
    </>
  )
}
