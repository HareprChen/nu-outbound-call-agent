/**
 * The guided tour for the public demo (GitHub Pages build only, see `Tour.tsx`).
 * Each step opens one screen and says what to look at there.
 */

export const REPO_URL = 'https://github.com/HareprChen/nu-outbound-call-agent'
/** The project page, which embeds this demo (GitHub Pages root). */
export const PROJECT_URL = 'https://hareprchen.github.io/nu-outbound-call-agent/'

export interface TourStep {
  /** App path the step opens. */
  path: string
  title: string
  body: string
  /** What to try on this screen. */
  tryThis: string
  /** True for the screens I built (post-call). */
  mine: boolean
}

export const TOUR_STEPS: TourStep[] = [
  {
    path: '/',
    title: 'Plan a call',
    body: 'Pick a template or describe the call in the chat. You set must-haves, what you would accept, and which personal details the agent may share.',
    tryThis: 'Choose a template, fill in the form and look at the review card before Start.',
    mine: false,
  },
  {
    path: '/live',
    title: 'The agent pauses and asks you',
    body: 'A scripted call to a clinic. When the clinic asks for a date of birth, which you set to "Ask me first", the agent says "one moment" and asks you instead of hanging up.',
    tryThis: 'Wait a few seconds for the question, then answer Share it or Don\u2019t share.',
    mine: false,
  },
  {
    path: '/history',
    title: 'Call history',
    body: 'Every call with its outcome: booked, needs follow-up, cancelled or refused. The outcome is decided by rules from the transcript, not by the agent\u2019s own claim.',
    tryThis: 'Sort by date, filter by status, then open a call.',
    mine: true,
  },
  {
    path: '/history?open=7d4c1f0e-1a2b-4c3d-8e9f-000000000002',
    title: 'Result: what you asked for vs. what you got',
    body: 'The result page shows each request next to what the business agreed to, which personal details were said on the call, and the full transcript. The outcome rules pass all 55 hand-written eval calls with zero wrong "booked".',
    tryThis: 'Compare the asked and got columns, then scroll the transcript.',
    mine: true,
  },
]
