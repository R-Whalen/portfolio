// The browser chrome colour for each header state. The hex values are what the browser renders for --color-bg
// (unlit) and --nav-bg-lit-opaque (lit) in styles/base/_root.scss, so change them together.
const THEME_COLORS = {
  dark: { unlit: '#090b19', lit: '#141527' },
  light: { unlit: '#e4ede8', lit: '#f3f7f2' },
}

// Self-contained because themeColorScript serialises it. Mirrors the header's CSS: lit when NavLight says so, or
// always on a page with no sentinel. Every tag is set, as React can add a second one while hydrating.
function paintThemeColor(colors: typeof THEME_COLORS) {
  const theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'
  const lit = !document.querySelector('[data-nav-sentinel]') || !!document.querySelector('header[data-lit="true"]')
  const color = colors[theme][lit ? 'lit' : 'unlit']
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute('content', color))
}

export const DEFAULT_THEME_COLOR = THEME_COLORS.dark.unlit

export function syncThemeColor() {
  paintThemeColor(THEME_COLORS)
}

// For an inline script placed after the page content, so the sentinel has been parsed by the time it runs.
export const themeColorScript = `(${paintThemeColor.toString()})(${JSON.stringify(THEME_COLORS)})`
