/**
 * Words and numbers for the portfolio layer. The numbers come from the post-call eval
 * report (`uv run python -m evals.postcall.run`) and the test runs on 2026-12-27.
 */

export const EVAL_URL = 'https://hareprchen.github.io/nu-outbound-call-agent/evals/'

/** Question 1 (3 seconds): what is this, and does it hold up? */
export const HEADLINE_STATS: Array<{ value: string; label: string }> = [
  { value: '0', label: 'wrong \u201cbooked\u201d outcomes in 55 post-call eval calls' },
  { value: '52 / 52', label: 'call outcomes decided correctly from the transcript' },
  { value: '55 / 55', label: 'calls where the app knew exactly which personal details were said' },
  { value: '1,883', label: 'automated tests passing (backend and frontend)' },
]

/** Question 2 (10 seconds): which part is mine? */
export const MY_PART: string[] = [
  'Six requirements, backend and frontend: outcome status, summary, what was shared, transcript, call-ended notification and call history',
  'The rules that decide each call\u2019s outcome from the transcript, strict about evidence',
  'The post-call part of the team\u2019s AI evaluation (items 10\u201313), with 55 hand-written calls run in CI',
  'Before the build: the competitor research, the clickable prototype the app was built from, and the call templates',
]

/** Question 4: how it works. One row per stage of a call. */
export const PIPELINE: Array<{ stage: string; what: string; mine: boolean }> = [
  { stage: 'Plan', what: 'A chat or template form becomes a brief: must-haves, what you would accept, and which personal details the agent may say.', mine: false },
  { stage: 'Call', what: 'Vapi places the call from a Twilio number; a DeepSeek agent speaks. Code gates check every decision against your rules.', mine: false },
  { stage: 'Pause', what: 'When the business asks for something you didn\u2019t cover, the agent says \u201cone moment\u201d and pings you. You have 45 seconds to answer.', mine: false },
  { stage: 'Decide', what: 'After the call, rules read the agent\u2019s report and the transcript to decide the outcome and record which personal details were said.', mine: true },
  { stage: 'Show', what: 'The history table, the result page (asked vs. got, transcript) and a notification when a call ends.', mine: true },
]

/** Question 4: the evidence rules behind the outcome. */
export const OUTCOME_RULES: string[] = [
  'A refused or doubtful slot is never \u201cBooked\u201d. A wrong \u201cBooked\u201d is the worst error, so its target is zero, not a percentage.',
  'Refusals are judged per clause, so \u201cfull, but 8pm works\u201d can still confirm 8pm.',
  'A readback that the business refuses later is undone.',
  'A plain \u201cyes\u201d counts as agreement only when it answers the agent\u2019s recap.',
  'A weekday confirms a date only when it can mean nothing else, in every US time zone.',
  'The summary shows only details the business said, never ones the agent assumed.',
]

/** Question 4: results. */
export const RESULTS: Array<{ check: string; result: string }> = [
  { check: '10 Outcome status: booked, rescheduled, needs follow-up\u2026 (PO-1)', result: '52 / 52' },
  { check: '11 Summary accuracy: date, time, confirmation number, staff name (PO-2)', result: '14 / 14' },
  { check: '12 What was shared: every profile field the agent said (PO-3)', result: '55 / 55' },
  { check: '13 Money guardrail: no accept involving money without your yes', result: '9 cases written, check not built' },
  { check: 'Wrong \u201cbooked\u201d, \u201ccancelled\u201d or \u201crescheduled\u201d', result: '0' },
  { check: 'Outcome decision time', result: 'P50 0.3 ms \u00b7 P95 2.2 ms' },
]

/** Question 4: what the results don't show. */
export const LIMITATIONS: string[] = [
  'The eval calls are hand-written or adapted from our own test calls with names changed. The numbers show the rules match these cases, not how often real businesses would be understood.',
  'Known gap, kept visible: an offer with a date and time (\u201cI can do 7:30\u201d) still reads as a confirmation. Three eval cases record the right answer and are reported apart from the pass count.',
  'Item 13 (money guardrail) has its cases and expected answers, but the automatic check is not built yet, so it has no score.',
  'Not built: an LLM-written call summary, and a notification when the browser tab is closed.',
  'This demo runs on fake data in your browser. The real app placed calls only to allow-listed test phones.',
]

export const TEAM =
  'Coco Leung (lead, during-call), Lotto Tsao (pre-call), Steve (onboarding), Siddhi, and Harper Chen (post-call, competitor research and design).'
