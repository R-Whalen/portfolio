import type { Copy } from './profile'

export type Belief = { title: string; body: Copy }

export const beliefs: readonly Belief[] = [
  {
    title: 'Get there before the fire',
    body: "A fire is a problem nobody reached first. I'd rather spend the time on the dull checks early than on the fix later, and owning something means that's my job.",
  },
  {
    title: 'Steer it, then check it',
    body: 'AI has moved the hard part of software from writing code to steering it and checking what comes back.',
  },
  {
    title: 'Speed is a feature',
    body: "People feel a slow page even when they can't say why. At Betfred I cut first load from 8 seconds to 1.5.",
  },
  { title: '', body: { owner: 'a fourth belief, or remove' } },
]
