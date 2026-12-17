import Link from 'next/link'
import { nav } from '@/config/site'

export function NavLinks() {
  return nav.map((item) => (
    <Link key={item.label} href={item.href}>
      {item.label}
    </Link>
  ))
}
