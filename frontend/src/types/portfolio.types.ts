export type SkillCategoryId = 'frontend' | 'backend' | 'tools' | 'cloud'

export type Skill = {
  id: string
  name: string
  category: SkillCategoryId
  iconSlug: string | null
}

export type TraitIconKey = 'gaming' | 'coffee' | 'running' | 'healthy'

export type Trait = {
  id: string
  title: string
  description: string
  icon: TraitIconKey | null
}

export type About = {
  name: string
  title: string
  description: string
}

export type Contact = {
  intro: string
  email: string
  linkedinUrl: string
  githubUrl: string
}

// Content shared by the layout (footer) and the About and Contact pages.
// Either record can be missing if nothing was entered in Keystone yet.
export type Profile = {
  about: About | null
  contact: Contact | null
  traits: Trait[]
}
