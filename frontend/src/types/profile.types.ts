// Profile content edited in Keystone (About, Contact and Trait lists) and the
// shapes the UI derives from it. Types only: no runtime code in this folder.

export type About = {
  name: string
  title: string
  description: string
}

// Public contact details from the Keystone Contact list (shown on the Contact
// page and in the footer). Not to be confused with the contact form message,
// which is ContactPayload in shared/contact.types.ts.
export type ContactDetails = {
  intro: string
  email: string
  linkedinUrl: string
  githubUrl: string
}

export type TraitIconKey = 'gaming' | 'coffee' | 'running' | 'healthy'

export type Trait = {
  id: string
  title: string
  description: string
  icon: TraitIconKey | null
}

// Content shared by the layout (footer) and the About and Contact pages.
// Either record can be missing if nothing was entered in Keystone yet.
export type Profile = {
  about: About | null
  contact: ContactDetails | null
  traits: Trait[]
}

export type SocialLinkId = 'linkedin' | 'github'

// A profile link that passed the https:// check, ready to render.
export type SocialLink = {
  id: SocialLinkId
  label: string
  href: string
}
