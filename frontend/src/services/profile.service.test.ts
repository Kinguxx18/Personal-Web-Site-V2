import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProfile } from './profile.service.ts'

afterEach(() => vi.unstubAllGlobals())

const about = { name: 'Jeramy Mairena', title: 'Full Stack Developer', description: 'Bio' }
const contact = { intro: 'Hi', email: '', linkedinUrl: '', githubUrl: '' }

describe('fetchProfile', () => {
  it('returns the first About and Contact records and the traits', async () => {
    const trait = { id: '1', title: 'Coffee', description: 'Daily', icon: 'coffee' }
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ data: { abouts: [about], contacts: [contact], traits: [trait] } })),
    )

    await expect(fetchProfile()).resolves.toEqual({ about, contact, traits: [trait] })
  })

  it('returns nulls and no traits when nothing was entered in Keystone', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ data: { abouts: [], contacts: [], traits: [] } })))

    await expect(fetchProfile()).resolves.toEqual({ about: null, contact: null, traits: [] })
  })
})
