export type Copy = string | { owner: string }

export const hello = {
  lead: "I'm Rob, a software engineer in Liverpool, about five years into building for the web.",
  body: [
    "I'm T-shaped, as I think every developer should be: deep in React and TypeScript, but never limited by them. The work I'm proudest of is the kind nobody notices, because it's been thought through so carefully that there's nothing left to complain about. It just works, quietly.",
    "That's why I'd rather understand the whole system than only my corner of it, and why I'd rather do the dull checks early than fight the fire later. These days that includes steering AI and checking what comes back. I was invited onto the group shaping how Betfred builds software with it.",
    "The best moments aren't my own code, though. They're reviews where I've disagreed with someone's approach. I have my truth and they have theirs, and the real answer is usually somewhere in between. The job is to find that truth and leave ego out of it. When someone sets aside a solution that would have worked, goes back, and comes up with something better than either of us started with, that stays with me.",
    "Away from work, I'm a regular at the gym, frequently lifting more weight than my body can frankly handle, and my knees aren't happy with me for it. I've played games for as long as I can remember, starting on a PlayStation 2 that arrived in the house before I did. I've come a long way since, from PC to GTA 6™ on the PS5, and I don't expect to grow out of it any time soon. I'll be good, not great, at competitive shooters for the rest of my life.",
    "Right now I'm the de facto front-end lead for Betfred's games work, leading the project behind its largest front-end release to date. On the side, I build sites and consult for freelance clients.",
  ] satisfies Copy[],
}

export const contact = {
  line: "If you'd like to talk, write to me. You can also find me on GitHub and LinkedIn, or read the CV.",
}
