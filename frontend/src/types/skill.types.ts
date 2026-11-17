// Skills edited in Keystone (Skill list) and the grouped shape the Skills page
// renders. Types only: no runtime code in this folder.

// Must match the Skill.category options in backend/schema.ts.
export type SkillCategoryId = 'frontend' | 'backend' | 'tools' | 'cloud'

export type Skill = {
  id: string
  name: string
  category: SkillCategoryId
  iconSlug: string | null
}

// One category card on the Skills page (built by groupSkillsByCategory).
export type SkillGroup = {
  id: SkillCategoryId
  label: string
  skills: Skill[]
}
