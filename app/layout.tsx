import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { profile } from '@/content/profile'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import '@fontsource/ibm-plex-mono/400.css'
import './globals.css'
import '@/styles/cover.css'
import '@/styles/welcome.css'
import '@/styles/chapters.css'
import '@/styles/skills.css'

const title = profile.name + ' | ' + profile.role
const description =
  'Desarrollador full stack de Medellín con enfoque en backend, APIs y bases de datos. Conoce Ventika, R.E.C y otros proyectos de Juan David.'

export const metadata: Metadata = {
  metadataBase: new URL('https://portafolio-roan-nine.vercel.app'),
  title,
  description,
  authors: [{ name: profile.name, url: profile.github }],
  openGraph: { title, description, type: 'website', locale: 'es_CO', images: ['/portal.webp'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/portal.webp'] },
}

export const viewport: Viewport = { themeColor: '#050b0d', colorScheme: 'dark' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO">
      <body>
        {children}
        {process.env.VERCEL_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
