import { projects } from '@/content/projects'

export const dynamic = 'force-static'

export function GET() {
  return Response.json(
    projects.map(({ id, name, field, tools, website, source }) => ({
      id,
      name,
      field,
      tools,
      website,
      source,
    })),
  )
}
