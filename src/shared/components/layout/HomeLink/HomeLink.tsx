'use client'

import Link from 'next/link'
import type { MouseEvent } from 'react'

type HomeLinkProps = Omit<React.ComponentProps<typeof Link>, 'href' | 'onClick'>

// Already on the home page, the router treats a link to "/" as going nowhere and leaves the scroll where it is,
// so the trip back to the top is made here. Elsewhere, and for new-tab clicks, the link behaves as usual.
function returnToTop(event: MouseEvent<HTMLAnchorElement>) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  document.querySelector<HTMLElement>('[popover]:popover-open')?.hidePopover()

  const { pathname, search, hash } = window.location
  if (pathname !== '/') return

  event.preventDefault()
  if (hash) window.history.replaceState(null, '', pathname + search)
  // No behaviour given, so CSS decides: smooth, or instant under reduced motion.
  window.scrollTo({ top: 0 })
}

export function HomeLink(props: HomeLinkProps) {
  return <Link {...props} href="/" onClick={returnToTop} />
}
