import type { About, Contact, Profile, Trait } from '../types/portfolio.types.ts'
import { graphqlRequest } from './graphql.service.ts'

// One request for everything the layout, About and Contact pages need.
const PROFILE_QUERY = `
  query Profile {
    abouts(take: 1) {
      name
      title
      description
    }
    contacts(take: 1) {
      intro
      email
      linkedinUrl
      githubUrl
    }
    traits(orderBy: { order: asc }) {
      id
      title
      description
      icon
    }
  }
`

type ProfileResponse = {
  abouts: About[] | null
  contacts: Contact[] | null
  traits: Trait[] | null
}

export async function fetchProfile(signal?: AbortSignal): Promise<Profile> {
  const data = await graphqlRequest<ProfileResponse>(PROFILE_QUERY, signal)
  return {
    about: data.abouts?.[0] ?? null,
    contact: data.contacts?.[0] ?? null,
    traits: data.traits ?? [],
  }
}
