import { describe, expect, it } from 'vitest'
import { COPYRIGHT, FOOTER_LINKS } from './footerLinks.ts'

describe('footer data', () => {
  it('links to the LinkedIn and GitHub profiles, in that order', () => {
    expect(FOOTER_LINKS).toEqual([
      { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/jeramy-mairena/' },
      { id: 'github', label: 'GitHub', href: 'https://github.com/Kinguxx18' },
    ])
  })

  it('uses secure absolute URLs', () => {
    for (const { href } of FOOTER_LINKS) {
      expect(href.startsWith('https://')).toBe(true)
    }
  })

  it('shows the fixed copyright text', () => {
    expect(COPYRIGHT).toBe('© Jeramy Mairena 2026')
  })
})
