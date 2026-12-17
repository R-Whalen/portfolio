import Link from 'next/link'
import { nav, site } from '@/config/site'

export function NavLinks() {
  return nav.map((item) => {
    if (item.href !== site.cv.href) {
      return (
        <Link key={item.label} href={item.href}>
          {item.label}
        </Link>
      )
    }
    return (
      <a
        key={item.label}
        href={item.href}
        aria-label={`${item.label} (PDF, ${site.cv.sizeKb} kB)`}
        target="_blank"
        rel="noopener"
      >
        {item.label}
      </a>
    )
  })
}
