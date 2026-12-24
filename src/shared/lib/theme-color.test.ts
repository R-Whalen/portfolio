import { beforeEach, describe, it, expect } from 'vitest'
import { syncThemeColor, themeColorScript } from './theme-color'

const addMeta = () => {
  const meta = document.createElement('meta')
  meta.name = 'theme-color'
  meta.content = 'initial'
  document.head.append(meta)
  return meta
}
const addSentinel = () => document.body.insertAdjacentHTML('beforeend', '<div data-nav-sentinel></div>')
const addHeader = (lit: boolean) => {
  const header = document.createElement('header')
  header.setAttribute('data-lit', String(lit))
  document.body.append(header)
  return header
}
const setTheme = (theme: string) => document.documentElement.setAttribute('data-theme', theme)

const painters = {
  syncThemeColor,
  'themeColorScript (inline)': () => new Function(themeColorScript)(),
}

describe.each(Object.entries(painters))('%s', (_name, paint) => {
  let meta: HTMLMetaElement

  beforeEach(() => {
    meta = addMeta()
  })

  it('uses the unlit colour for dark while the header is unlit', () => {
    setTheme('dark')
    addSentinel()
    addHeader(false)
    paint()
    expect(meta.content).toBe('#090b19')
  })

  it('uses the lit colour for dark once the header is lit', () => {
    setTheme('dark')
    addSentinel()
    addHeader(true)
    paint()
    expect(meta.content).toBe('#141527')
  })

  it('uses the light palette in light mode', () => {
    setTheme('light')
    addSentinel()
    const header = addHeader(false)
    paint()
    expect(meta.content).toBe('#e4ede8')

    header.setAttribute('data-lit', 'true')
    paint()
    expect(meta.content).toBe('#f3f7f2')
  })

  it('treats a page with no sentinel as always lit', () => {
    setTheme('light')
    paint()
    expect(meta.content).toBe('#f3f7f2')
  })

  it('defaults to dark when data-theme is missing', () => {
    paint()
    expect(meta.content).toBe('#141527')
  })

  it('updates every theme-color tag', () => {
    setTheme('dark')
    const second = addMeta()
    paint()
    expect(meta.content).toBe('#141527')
    expect(second.content).toBe('#141527')
  })

  it('ignores other meta tags and tolerates having none', () => {
    const other = document.createElement('meta')
    other.name = 'description'
    other.content = 'keep'
    document.head.append(other)
    paint()
    expect(other.content).toBe('keep')

    document.head.innerHTML = ''
    expect(() => paint()).not.toThrow()
  })
})
