type NavigationEnd = { loadEventEnd: number; domContentLoadedEventEnd: number }

// LCP is the honest figure; where the browser has none (Safari, Firefox), the navigation's finish stands in for it.
export function chooseLitTime(lcp: number, navigation: NavigationEnd | undefined) {
  if (lcp) return lcp
  return navigation ? navigation.loadEventEnd || navigation.domContentLoadedEventEnd : 0
}
