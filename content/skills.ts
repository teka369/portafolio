interface Tool {
  name: string
  mark: string
  color: string
}

interface Layer {
  title: string
  tools: Tool[]
  more: string
}

export const stack: Layer[] = [
  {
    title: 'Backend y APIs',
    tools: [
      { name: 'Node.js', mark: 'nodedotjs', color: '#83d472' },
      { name: 'NestJS', mark: 'nestjs', color: '#ff557a' },
      { name: 'Express', mark: 'express', color: '#e9f8fc' },
      { name: 'GraphQL', mark: 'graphql', color: '#f366c1' },
    ],
    more: 'REST y WebSockets',
  },
  {
    title: 'Frontend',
    tools: [
      { name: 'Next.js', mark: 'nextdotjs', color: '#ffffff' },
      { name: 'React', mark: 'react', color: '#61dafb' },
      { name: 'TypeScript', mark: 'typescript', color: '#62aaff' },
      { name: 'Tailwind CSS', mark: 'tailwindcss', color: '#48d8f9' },
    ],
    more: 'JavaScript, HTML y CSS',
  },
  {
    title: 'Bases de datos',
    tools: [
      { name: 'PostgreSQL', mark: 'postgresql', color: '#81bfff' },
      { name: 'Prisma', mark: 'prisma', color: '#b8f4ef' },
      { name: 'Redis', mark: 'redis', color: '#ff6554' },
      { name: 'MySQL', mark: 'mysql', color: '#66c7f5' },
    ],
    more: 'TypeORM',
  },
  {
    title: 'Infraestructura',
    tools: [
      { name: 'Docker', mark: 'docker', color: '#50aeff' },
      { name: 'Git', mark: 'git', color: '#ff7759' },
      { name: 'Linux', mark: 'linux', color: '#ffd16a' },
      { name: 'Vercel', mark: 'vercel', color: '#ffffff' },
    ],
    more: 'GitHub y CI/CD',
  },
]

export const assistants: (Tool & { task: string })[] = [
  {
    name: 'ChatGPT',
    mark: 'openai',
    color: '#9af5cf',
    task: 'Desgloso requisitos en tareas y preparo los prompts que después uso con Claude.',
  },
  {
    name: 'Claude',
    mark: 'claude',
    color: '#ff9775',
    task: 'Trabajo sobre el código y contrasto las soluciones con ChatGPT antes de probarlas.',
  },
  {
    name: 'Grok',
    mark: 'grok',
    color: '#f7fffd',
    task: 'Automatizo tareas repetitivas y desarrollo proyectos independientes.',
  },
  {
    name: 'Gemini',
    mark: 'gemini',
    color: '#8cb8ff',
    task: 'Investigo temas del día a día, comparo fuentes y aclaro dudas puntuales.',
  },
]
