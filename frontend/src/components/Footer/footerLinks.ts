export type FooterLink = {
  id: 'linkedin' | 'github'
  label: string
  href: string
}

export const FOOTER_LINKS: FooterLink[] = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/jeramy-mairena/',
  },
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/Kinguxx18',
  },
]

export const COPYRIGHT = '© Jeramy Mairena 2026'
