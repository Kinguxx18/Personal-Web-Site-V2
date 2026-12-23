import type { SkillCategoryId } from '../types/skill.types.ts'

// Display order and labels; the ids match the Skill.category options in
// backend/schema.ts. Each category's color lives in Styles/variables.css.
export const SKILL_CATEGORIES: { id: SkillCategoryId; label: string }[] = [
  { id: 'frontend', label: 'Front End' },
  { id: 'backend', label: 'Back End' },
  { id: 'tools', label: 'Tools' },
  { id: 'cloud', label: 'Cloud' },
]
