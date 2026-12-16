export type Copy = string | { owner: string }

export const hello = {
  lead: "I'm Rob, a software engineer in Liverpool. I've spent about five years building for the web, starting with a two-year internship, and I'm deepest in React and TypeScript.",
  body: [
    "I'd rather understand the whole system than only my corner of it, so I pick up whatever the team needs: APIs, pipelines, testing, releases, SEO. I like to get ahead of problems before they turn into fires, and I treat what I ship as mine to look after.",
    { owner: 'a sentence or two about life outside work' },
  ] satisfies Copy[],
}

export const now = {
  updated: 'Updated December 2026',
  body: [
    "At Betfred Games I'm project lead on the casino platform consolidation, which is Betfred's largest front-end release to date. I'm also building this site.",
    { owner: "what you're learning or reading" },
  ] satisfies Copy[],
}

export const contact = {
  line: "If you'd like to talk, write to me. You can also find me on GitHub and LinkedIn, or read the CV.",
}
