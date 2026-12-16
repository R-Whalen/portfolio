import type { Copy } from './profile'

export type TimelineEntry = { when: Copy; what: string }

export const timeline: readonly TimelineEntry[] = [
  { when: '2026', what: 'Freelance for three clients, alongside Betfred.' },
  { when: '2025', what: 'Betfred Games, now leading the casino platform consolidation.' },
  { when: '2024', what: 'Bettormetrics, until July 2025.' },
  { when: '2023', what: 'Associate at Ivanti.' },
  { when: '2021', what: 'Intern at Ivanti.' },
  {
    when: { owner: 'graduation year' },
    what: 'First-class BSc Computer Science, Liverpool John Moores University.',
  },
]
