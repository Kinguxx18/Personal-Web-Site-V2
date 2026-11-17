import { describe, expect, it } from 'vitest'
import { getSocialLinks } from './socialLinks.util.ts'

const contact = {
  intro: '',
  email: '',
  linkedinUrl: 'https://www.linkedin.com/in/jeramy-mairena/',
  githubUrl: 'https://github.com/Kinguxx18',
}

describe('getSocialLinks', () => {
  it('returns LinkedIn and GitHub, in that order', () => {
    expect(getSocialLinks(contact)).toEqual([
      { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/jeramy-mairena/' },
      { id: 'github', label: 'GitHub', href: 'https://github.com/Kinguxx18' },
    ])
  })

  it('skips empty and non-https values', () => {
    expect(getSocialLinks({ ...contact, linkedinUrl: '' })).toEqual([
      { id: 'github', label: 'GitHub', href: 'https://github.com/Kinguxx18' },
    ])
    expect(getSocialLinks({ ...contact, githubUrl: 'javascript:alert(1)', linkedinUrl: 'http://x.com' })).toEqual([])
  })

  it('returns no links when there is no contact record', () => {
    expect(getSocialLinks(null)).toEqual([])
  })
})
