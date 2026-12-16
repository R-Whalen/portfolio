export type NavItem = {
  label: string
  href: string
}

export const site = {
  name: 'Robert Whalen',
  shortName: 'Rob Whalen',
  url: 'https://robert-whalen.dev',
  locale: 'en-GB',
  email: 'RobertWhalenBusiness@hotmail.com',
  github: 'https://github.com/R-Whalen',
  linkedin: 'https://www.linkedin.com/in/robert-whalen-40a404217',
  cv: { href: '/cv/robert-whalen-cv.pdf', label: 'CV', sizeKb: 79 },
} as const

export const nav: readonly NavItem[] = [
  { label: 'About', href: '#about' },
  { label: site.cv.label, href: site.cv.href },
  { label: 'Email', href: `mailto:${site.email}` },
]
