export const profile = {
  name: 'Juan David Guarín Romero',
  email: 'guarinromerojuandavid@gmail.com',
  github: 'https://github.com/teka369',
  location: 'Medellín, Colombia',
  role: 'Desarrollador Full Stack',
}

export const navigation = [
  { id: 'hero', label: 'Inicio' },
  { id: 'projects', label: 'Proyectos' },
  { id: 'about', label: 'Sobre mí' },
  { id: 'skills', label: 'Habilidades' },
] as const

export const stack = [
  { title: 'Backend y APIs', tools: 'Node.js, NestJS, Express, REST, GraphQL, WebSockets' },
  { title: 'Bases de datos', tools: 'PostgreSQL, MySQL, Redis, Prisma, TypeORM' },
  { title: 'Frontend', tools: 'React, Next.js, TypeScript, JavaScript, Tailwind CSS, HTML y CSS' },
  { title: 'Infraestructura', tools: 'Docker, Linux, Git, GitHub, CI/CD, Vercel' },
]
