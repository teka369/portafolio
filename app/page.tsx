import { Navigation } from '@/components/navigation'
import { Hero } from '@/components/hero'
import { Stage } from '@/components/stage'
import { Projects } from '@/components/projects'
import { About, Skills } from '@/components/profile'
import { Contact } from '@/components/contact'

export default function Home() {
  return (
    <>
      <a href="#projects" className="skip">
        Saltar a proyectos
      </a>
      <Navigation />
      <main>
        <Stage />
        <Hero />
        <Projects />
        <About />
        <Skills />
        <Contact configured={Boolean(process.env.RESEND_API_KEY)} />
      </main>
    </>
  )
}
