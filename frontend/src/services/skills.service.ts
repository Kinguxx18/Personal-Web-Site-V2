import type { Skill } from '../types/portfolio.types.ts'
import { graphqlRequest } from './graphql.service.ts'

const SKILLS_QUERY = `
  query Skills {
    skills(orderBy: { order: asc }) {
      id
      name
      category
      iconSlug
    }
  }
`

export async function fetchSkills(signal?: AbortSignal): Promise<Skill[]> {
  const data = await graphqlRequest<{ skills: Skill[] | null }>(SKILLS_QUERY, signal)
  return data.skills ?? []
}
