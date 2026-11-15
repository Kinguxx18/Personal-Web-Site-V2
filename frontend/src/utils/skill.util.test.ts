import { describe, expect, it } from 'vitest'
import type { Skill } from '../types/portfolio.types.ts'
import { getSkillMonogram, groupSkillsByCategory } from './skill.util.ts'

const skill = (id: string, category: Skill['category']): Skill => ({
  id,
  name: id,
  category,
  iconSlug: null,
})

describe('groupSkillsByCategory', () => {
  it('uses the fixed category order and keeps the incoming order inside each group', () => {
    const groups = groupSkillsByCategory([
      skill('aws', 'cloud'),
      skill('react', 'frontend'),
      skill('git', 'tools'),
      skill('angular', 'frontend'),
      skill('node', 'backend'),
    ])

    expect(groups.map((group) => group.id)).toEqual(['frontend', 'backend', 'tools', 'cloud'])
    expect(groups[0].skills.map((s) => s.id)).toEqual(['react', 'angular'])
    expect(groups[0].label).toBe('Front End')
  })

  it('leaves out categories without skills', () => {
    expect(groupSkillsByCategory([skill('git', 'tools')]).map((group) => group.id)).toEqual(['tools'])
    expect(groupSkillsByCategory([])).toEqual([])
  })
})

describe('getSkillMonogram', () => {
  it.each([
    ['C#', 'C#'],
    ['AWS', 'AWS'],
    ['REST', 'REST'],
    ['Azure', 'Az'],
    ['GraphQL', 'Gr'],
    ['Agile Methodologies', 'AM'],
    ['  OOP  ', 'OOP'],
  ])('%s -> %s', (name, expected) => {
    expect(getSkillMonogram(name)).toBe(expected)
  })
})
