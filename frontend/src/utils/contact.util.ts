import type { Contact } from '../types/portfolio.types.ts'

export type SocialLinkId = 'linkedin' | 'github'

export type SocialLink = {
  id: SocialLinkId
  label: string
  href: string
}

function isHttpsUrl(value: string | null | undefined): value is string {
  return typeof value === 'string' && /^https:\/\/\S+$/.test(value.trim())
}

// The profile links that are filled in, in a fixed order. Anything that is not
// a full https:// URL is skipped instead of producing a broken link.
export function getSocialLinks(contact: Contact | null): SocialLink[] {
  if (!contact) return []

  const links: SocialLink[] = []
  if (isHttpsUrl(contact.linkedinUrl)) {
    links.push({ id: 'linkedin', label: 'LinkedIn', href: contact.linkedinUrl.trim() })
  }
  if (isHttpsUrl(contact.githubUrl)) {
    links.push({ id: 'github', label: 'GitHub', href: contact.githubUrl.trim() })
  }
  return links
}
