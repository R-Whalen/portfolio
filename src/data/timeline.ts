export type YearMonth = { year: number; month: number }

export type Stop = {
  name: string
  detail?: string
  date: string
  at: YearMonth
  kind: 'station' | 'minor'
  line: 'main' | 'branch'
  /** Which side of the horizontal line the label sits, chosen so neighbouring labels don't collide. */
  side: 'above' | 'below'
  /** Shares its point with the previous stop, so on the vertical line its label stacks under that stop's label. */
  stacked?: true
}

// LJMU's start month isn't on the CV, so it's set to the usual September; only the year is shown.
export const stops: readonly Stop[] = [
  {
    name: 'LJMU',
    detail: 'BSc Computer Science',
    date: '2019',
    at: { year: 2019, month: 9 },
    kind: 'station',
    line: 'main',
    side: 'above',
  },
  {
    name: 'Ivanti',
    detail: 'Intern, alongside my degree',
    date: 'Sep 2021',
    at: { year: 2021, month: 9 },
    kind: 'station',
    line: 'main',
    side: 'above',
  },
  {
    name: 'Graduated, first class',
    date: 'May 2023',
    at: { year: 2023, month: 5 },
    kind: 'minor',
    line: 'main',
    side: 'above',
  },
  {
    name: 'Full-time associate',
    detail: 'Ivanti',
    date: 'May 2023',
    at: { year: 2023, month: 5 },
    kind: 'minor',
    line: 'main',
    side: 'below',
    stacked: true,
  },
  {
    name: 'Bettormetrics',
    detail: 'Front-end engineer',
    date: 'Jun 2024',
    at: { year: 2024, month: 6 },
    kind: 'station',
    line: 'main',
    side: 'below',
  },
  {
    name: 'Betfred',
    detail: 'De-facto dev lead, Games',
    date: 'Aug 2025',
    at: { year: 2025, month: 8 },
    kind: 'station',
    line: 'main',
    side: 'above',
  },
  {
    name: 'Freelance',
    date: 'Mar 2026',
    at: { year: 2026, month: 3 },
    kind: 'station',
    line: 'branch',
    side: 'below',
  },
]

export const nextStop = { label: 'Next stop', srName: 'Next stop: still to be decided' }
