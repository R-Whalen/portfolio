import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockIntersectionObserver, mockMatchMedia } from '@/test/browser-mocks'
import { TurnBackButton, TurnOverButton } from '../FlipControls/FlipControls'
import { FlipCard } from './FlipCard'

const FINE_HOVER = '(hover: hover) and (pointer: fine)'
const REDUCED = '(prefers-reduced-motion: reduce)'

const front = (
  <>
    <p>Front of the card</p>
    <TurnOverButton />
  </>
)
const back = (
  <>
    <h2 tabIndex={-1} data-flip-focus>
      Back of the card
    </h2>
    <TurnBackButton />
    <p>Bare paper</p>
    <a href="#somewhere">A link on the back</a>
  </>
)

function setup(media: Record<string, boolean> = { [FINE_HOVER]: true }) {
  const matchMedia = mockMatchMedia(media)
  const observers = mockIntersectionObserver()
  const user = userEvent.setup({ delay: null })
  const view = render(
    <>
      <button type="button">Outside the card</button>
      <FlipCard front={front} back={back} />
    </>,
  )
  const card = view.container.querySelector<HTMLElement>('[data-flipped]')!
  const faces = {
    front: screen.getByText('Front of the card').parentElement!,
    back: screen.getByText('Bare paper').parentElement!,
  }
  return { user, card, faces, matchMedia, observers, unmount: view.unmount, nudge: () => card.querySelector('[data-nudging]')! }
}

// Fake timers are scoped to the blocks that need them: user-event waits on a real setTimeout between actions, which
// never fires under fake timers, so a block that clicks through user-event must not enable them.
const useFakeTimers = () =>
  beforeEach(() => {
    vi.useFakeTimers()
  })

describe('turning over', () => {
  it('starts face up with the back inert', () => {
    const { card, faces } = setup()
    expect(card).toHaveAttribute('data-flipped', 'false')
    expect(faces.front).not.toHaveAttribute('inert')
    expect(faces.back).toHaveAttribute('inert')
  })

  it('turns over from the cover button, swaps which face is inert and focuses the back', async () => {
    const { user, card, faces } = setup()
    await user.click(screen.getByRole('button', { name: 'Turn the postcard over' }))

    expect(card).toHaveAttribute('data-flipped', 'true')
    expect(faces.front).toHaveAttribute('inert')
    expect(faces.back).not.toHaveAttribute('inert')
    expect(screen.getByRole('heading', { name: 'Back of the card' })).toHaveFocus()
  })

  it('turns back with the Turn back button and returns focus to the cover button', async () => {
    const { user, card } = setup()
    await user.click(screen.getByRole('button', { name: 'Turn the postcard over' }))
    await user.click(screen.getByRole('button', { name: 'Turn back' }))

    expect(card).toHaveAttribute('data-flipped', 'false')
    expect(screen.getByRole('button', { name: 'Turn the postcard over' })).toHaveFocus()
  })
})

describe('Escape', () => {
  it('turns back from inside the card and returns focus to the cover button', async () => {
    const { user, card } = setup()
    await user.click(screen.getByRole('button', { name: 'Turn the postcard over' }))
    await user.keyboard('{Escape}')

    expect(card).toHaveAttribute('data-flipped', 'false')
    expect(screen.getByRole('button', { name: 'Turn the postcard over' })).toHaveFocus()
  })

  it('is ignored from elsewhere on the page, where it belongs to another control', async () => {
    const { user, card } = setup()
    await user.click(screen.getByRole('button', { name: 'Turn the postcard over' }))
    const outside = screen.getByRole('button', { name: 'Outside the card' })
    outside.focus()
    await user.keyboard('{Escape}')

    expect(card).toHaveAttribute('data-flipped', 'true')
    expect(outside).toHaveFocus()
  })
})

describe('clicking the back', () => {
  async function flip(context: ReturnType<typeof setup>) {
    await context.user.click(screen.getByRole('button', { name: 'Turn the postcard over' }))
  }

  it('turns back when the bare paper is clicked', async () => {
    const context = setup()
    await flip(context)
    await context.user.click(screen.getByText('Bare paper'))

    expect(context.card).toHaveAttribute('data-flipped', 'false')
  })

  it('stays put when a link is clicked', async () => {
    const context = setup()
    await flip(context)
    await context.user.click(screen.getByRole('link', { name: 'A link on the back' }))

    expect(context.card).toHaveAttribute('data-flipped', 'true')
  })

  it('stays put when the click ends a text selection', async () => {
    const context = setup()
    await flip(context)
    vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => 'Bare' } as Selection)
    await context.user.click(screen.getByText('Bare paper'))

    expect(context.card).toHaveAttribute('data-flipped', 'true')
  })
})

describe('server render', () => {
  it('leaves out the cover button until the page has hydrated, so there is no dead control', () => {
    const html = renderToString(<FlipCard front={front} back={back} />)
    expect(html).toContain('Front of the card')
    expect(html).not.toContain('Turn the postcard over')
  })
})

describe('nudge', () => {
  useFakeTimers()

  const visible = (context: ReturnType<typeof setup>, isIntersecting = true) =>
    act(() => context.observers.instances[0].trigger([{ target: context.card, isIntersecting }]))

  it('wobbles once the card has been mostly in view for three seconds', () => {
    const context = setup()
    visible(context)
    act(() => vi.advanceTimersByTime(2999))
    expect(context.nudge()).toHaveAttribute('data-nudging', 'false')

    act(() => vi.advanceTimersByTime(1))
    expect(context.nudge()).toHaveAttribute('data-nudging', 'true')
  })

  it('does not wobble if the card scrolls out of view first', () => {
    const context = setup()
    visible(context)
    act(() => vi.advanceTimersByTime(2000))
    visible(context, false)
    act(() => vi.advanceTimersByTime(5000))

    expect(context.nudge()).toHaveAttribute('data-nudging', 'false')
  })

  // jsdom has no AnimationEvent, so React listens for the prefixed name.
  it('stops when the animation ends, and only ever happens once', () => {
    const context = setup()
    visible(context)
    act(() => vi.advanceTimersByTime(3000))
    fireEvent(context.nudge(), new Event('webkitAnimationEnd', { bubbles: true }))
    expect(context.nudge()).toHaveAttribute('data-nudging', 'false')

    visible(context)
    act(() => vi.advanceTimersByTime(10_000))
    expect(context.nudge()).toHaveAttribute('data-nudging', 'false')
  })

  it.each([
    ['hovers', (card: HTMLElement) => fireEvent.pointerEnter(card)],
    ['presses', (card: HTMLElement) => fireEvent.pointerDown(card)],
    ['focuses inside', () => screen.getByRole('button', { name: 'Turn the postcard over' }).focus()],
  ])('never wobbles for a visitor who %s the card', (_, interact) => {
    const context = setup()
    visible(context)
    act(() => interact(context.card))
    act(() => vi.advanceTimersByTime(10_000))

    expect(context.nudge()).toHaveAttribute('data-nudging', 'false')
  })

  it('does not observe the card at all under reduced motion', () => {
    const context = setup({ [REDUCED]: true })
    expect(context.observers.instances).toHaveLength(0)
    act(() => vi.advanceTimersByTime(10_000))
    expect(context.nudge()).toHaveAttribute('data-nudging', 'false')
  })

  it('disconnects its observer and cancels the pending wobble on unmount', () => {
    const context = setup()
    visible(context)
    const { instances } = context.observers
    context.unmount()
    act(() => vi.advanceTimersByTime(5000))

    expect(instances[0].disconnected).toBe(true)
  })
})

describe('tilt', () => {
  useFakeTimers()

  const rect = { left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100, x: 0, y: 0, toJSON: () => ({}) }

  function hover(context: ReturnType<typeof setup>, clientX: number, clientY: number, pointerType = 'mouse') {
    context.card.getBoundingClientRect = () => rect
    fireEvent.pointerMove(context.card, { clientX, clientY, pointerType })
    act(() => vi.advanceTimersByTime(1000))
  }
  const tilt = (card: HTMLElement) => [card.style.getPropertyValue('--tilt-x'), card.style.getPropertyValue('--tilt-y')]

  it('leans towards the pointer and settles on the exact target', () => {
    const context = setup()
    hover(context, 150, 25)
    expect(tilt(context.card)).toEqual(['0.5000', '-0.5000'])
  })

  it('levels out when the pointer leaves', () => {
    const context = setup()
    hover(context, 200, 100)
    fireEvent.pointerLeave(context.card)
    act(() => vi.advanceTimersByTime(1000))

    expect(tilt(context.card)).toEqual(['0.0000', '0.0000'])
  })

  it('ignores touch pointers', () => {
    const context = setup()
    hover(context, 150, 25, 'touch')
    expect(tilt(context.card)).toEqual(['', ''])
  })

  it('ignores the pointer under reduced motion', () => {
    const context = setup({ [FINE_HOVER]: true, [REDUCED]: true })
    hover(context, 150, 25)
    expect(tilt(context.card)).toEqual(['', ''])
  })

  it('levels out when the card is turned over, and ignores the pointer while it is', () => {
    const context = setup()
    hover(context, 200, 100)
    fireEvent.click(screen.getByRole('button', { name: 'Turn the postcard over' }))
    act(() => vi.advanceTimersByTime(1000))
    expect(tilt(context.card)).toEqual(['0.0000', '0.0000'])

    hover(context, 0, 0)
    expect(tilt(context.card)).toEqual(['0.0000', '0.0000'])
  })
})
