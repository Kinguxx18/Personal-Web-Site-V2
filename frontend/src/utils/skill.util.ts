import { SKILL_CATEGORIES } from '../constants/skills.constants.ts'
import type { Skill, SkillCategoryId } from '../types/portfolio.types.ts'

export type SkillGroup = {
  id: SkillCategoryId
  label: string
  skills: Skill[]
}

// Groups skills in the fixed category order, keeping the order they arrived in
// and leaving out categories without skills.
export function groupSkillsByCategory(skills: Skill[]): SkillGroup[] {
  return SKILL_CATEGORIES.map((category) => ({
    ...category,
    skills: skills.filter((skill) => skill.category === category.id),
  })).filter((group) => group.skills.length > 0)
}

// Short label for skills without a logo: short names are kept whole (C#, AWS,
// SQL), several words become initials (Agile Methodologies -> AM), and longer
// single words use their first two letters (Azure -> Az).
export function getSkillMonogram(name: string): string {
  const trimmed = name.trim()
  const words = trimmed.split(/\s+/).filter(Boolean)

  if (words.length > 1) {
    return words
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join('')
  }
  if (trimmed.length <= 4) return trimmed
  return trimmed.slice(0, 2)
}
