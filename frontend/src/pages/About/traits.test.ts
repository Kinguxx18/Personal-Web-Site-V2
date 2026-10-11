import { describe, expect, it } from 'vitest'
import { TRAITS } from './traits.ts'

describe('TRAITS', () => {
  it('keeps the four traits, in order, with their exact titles and descriptions', () => {
    expect(TRAITS.map(({ title, description }) => ({ title, description }))).toEqual([
      {
        title: 'Gaming',
        description: 'Games inspire my eye for detail, interaction, and immersive experiences.',
      },
      {
        title: 'Coffee',
        description: 'Coffee is part of my daily routine and keeps me energized while I learn and build.',
      },
      {
        title: 'Running',
        description: 'Running helps me stay disciplined, clear my mind, and keep moving forward.',
      },
      {
        title: 'Healthy Lifestyle',
        description:
          'I value maintaining a healthy lifestyle and finding balance between work, learning, and personal well-being.',
      },
    ])
  })

  it('gives every trait an icon', () => {
    for (const { title, icon } of TRAITS) {
      expect(icon, title).toBeDefined()
    }
  })
})
