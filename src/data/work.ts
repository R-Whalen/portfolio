export type WorkStory = {
  id: string
  title: string
  meta: string
  body: readonly string[]
  link?: { href: string; label: string }
}

export const work: readonly WorkStory[] = [
  {
    id: 'betfred',
    title: 'Casino platform consolidation',
    meta: 'Betfred Games, August 2025 to now. Official title Front-end Engineer.',
    body: [
      "I was made project lead on merging the casino platforms into one, Betfred's largest front-end release to date. Slots went from 24th to 2nd on Google and click-through rose 13%. First load dropped from 8 seconds to 1.5 in Lighthouse, and build pipelines from 25 minutes to 5.",
      'I was invited onto the SDLC working group, and named Employee of the Month twice, company-wide in November 2026 and in Games in May 2026.',
    ],
  },
  {
    id: 'ivanti',
    title: 'Ivanti, intern to associate',
    meta: 'Ivanti, September 2021 to June 2024. Associate from April 2023.',
    body: [
      "I joined as an intern and stayed on as an associate. Ivanti's APIs got 60% faster, and the work reached more than 3,000 repos. I mentored two interns along the way.",
    ],
  },
  {
    id: 'site',
    title: 'This site',
    meta: 'robert-whalen.dev, 2026.',
    body: [
      'A personal site drawn as a railway poster, with the scene built from flat SVG plates that a script generates.',
    ],
    link: { href: '/colophon', label: 'How this site is built' },
  },
]
