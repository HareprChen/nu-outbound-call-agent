# Voca: an AI agent that makes phone calls for you

**Tell it what you need, and it calls the business. When it's missing something, it pauses and asks you instead of hanging up.**

**[Try the interactive demo →](https://hareprchen.github.io/nu-outbound-call-agent/)** &nbsp;·&nbsp; [Pitch deck](https://hareprchen.github.io/nu-outbound-call-agent/deck/)

The demo runs in your browser on fake data (no calls are placed). A 1-minute guided tour walks
through planning a call, the agent pausing to ask you, and the post-call screens I built.

Voca places real outbound phone calls, such as booking or moving a restaurant table or a doctor's
appointment. You set up the call in a short chat. The agent calls from a Twilio number, speaks for
you, and follows your rules. When the business asks for something you didn't cover, like a date of
birth or a deposit, the agent says "one moment", pings you, and continues with your one-tap answer.
After the call you get a result page that shows what you asked for next to what you actually got.

Built by a team of five at NU Launch Labs (Northeastern University), October to December 2026.

| Live call: the agent pauses and asks you | Result: what you asked for vs. what you got |
|---|---|
| ![Live call](docs/images/live-call.jpg) | ![Call result](docs/images/call-result.jpg) |

## How it works

```mermaid
flowchart LR
    U[You: chat or<br/>template form] --> B[Brief<br/>goals · rules · what<br/>the agent may share]
    B --> C[POST /calls<br/>Vapi + Twilio]
    C --> A[In-call agent<br/>DeepSeek via Vapi]
    A -- missing info --> P[Pause and ping you<br/>45 s to reply]
    P -- your answer --> A
    A --> R[report_outcome<br/>+ transcript]
    R --> J[Post-call jobs<br/>outcome · shared fields<br/>· asked vs. got]
    J --> H[Result page,<br/>call history,<br/>call-ended notice]
```

| Stage | What it does | Code |
|---|---|---|
| **Pre-call** | A chat or template form turns your request into a brief: must-haves, nice-to-haves, what you'd accept, and which profile fields the agent may say. A review card shows the opening line before Start. | [`frontend/src/precall/`](frontend/src/precall/), [`backend/app/briefs/`](backend/app/briefs/) |
| **During the call** | Vapi runs the voice, DeepSeek runs the agent. Code gates and Python offer scoring check every decision against your rules. The agent pauses and pings you for anything it can't decide. You can also pause, end, or type an instruction. | [`backend/app/calls/`](backend/app/calls/), [`frontend/src/live-call/`](frontend/src/live-call/) |
| **Post-call** | Rules decide the outcome from the transcript (booked, needs follow-up, refused…), record which personal details were said, and build the asked-vs-got rows. The result page, history table and notification show it. | [`backend/app/postcall/`](backend/app/postcall/), [`frontend/src/result/`](frontend/src/result/), [`frontend/src/history/`](frontend/src/history/) |
| **Platform** | FastAPI on Railway, React + Vite on Vercel, Supabase (Postgres, Auth, Realtime) with row-level security on every table, JSON Schema contracts with generated Python and TypeScript types. | [`backend/`](backend/), [`supabase/`](supabase/), [`contracts/`](contracts/) |

The full design: [system overview](docs/system-overview.md) (diagrams), [architecture](docs/architecture.md),
[during-call tech doc](docs/tech-doc-during-call.md) and [project status](docs/status.md).

## My contribution

I owned the **post-call** area: everything that happens after the business hangs up. These are
the six requirements assigned to me in the team's PRD, backend and frontend:

| Requirement | What I built | Code |
|---|---|---|
| **PO-1 Outcome status** | Rules that decide booked, rescheduled, cancelled, needs follow-up or failed from the agent's report and the transcript, strict about evidence (below). Runs as a post-call job. | [`decide.py`](backend/app/postcall/decide.py), [`jobs.py`](backend/app/postcall/jobs.py), [`handlers.py`](backend/app/postcall/handlers.py) |
| **PO-2 Summary** | The agreed date, time, confirmation number and staff name, showing only details the business actually said, never ones the agent assumed. | [`decide.py`](backend/app/postcall/decide.py) (`confirmed_details`) |
| **PO-3 What was shared** | A record of every profile field the agent said on the call, shown on the result page. | [`decide.py`](backend/app/postcall/decide.py), [`jobs.py`](backend/app/postcall/jobs.py) |
| **PO-4 Transcript** | The transcript on the result page, in spoken order. Audio is never stored. | [`result/`](frontend/src/result/) |
| **PO-5 Call-ended notification** | A browser notification when a call ends while the tab is open, which tells a call that just ended apart from one loaded from history. | [`useCallEndedNotification.ts`](frontend/src/postcall/useCallEndedNotification.ts) |
| **PO-6 Call history** | The `GET /calls` and `GET /calls/{id}/result` API, the history screen and the result page, connected to the real API with retry. Browser Back closes an open result. | [`history.py`](backend/app/postcall/history.py), [`history/`](frontend/src/history/), [`postcall/api.ts`](frontend/src/postcall/api.ts) |

**Evidence rules for the outcome.** A refused or doubtful slot is never "Booked". A readback the
business later refuses is undone. Refusals are judged per clause, so "full, but 8pm works" can still
confirm. A weekday only confirms a date when it can mean nothing else in any US time zone.

**Post-call evaluation.** I owned the post-call part of the team's AI evaluation plan (items 10 to
13) and built its suite: 55 hand-written calls, run in CI. ([`backend/evals/postcall/`](backend/evals/postcall/))
- **10 Outcome status (PO-1):** must match the transcript. A wrong "Booked" is the worst error, so
  its target is zero.
- **11 Summary accuracy (PO-2):** date, time, confirmation number and staff name must match the
  transcript exactly, with nothing made up.
- **12 What was shared (PO-3):** every profile field the agent said must be caught. Missing one
  breaks the app's promise about personal data.
- **13 Money guardrail:** an accept that involves money without the user's yes to that amount is a
  breach. I wrote the cases and their expected answers; the automatic check is not built yet.

**Before the build** (October), I owned two of the team's research and design tasks, plus the call
templates:
- **Competitor research.** Compared existing AI calling agents, such as Google Gemini, Meta Muse
  and Instinct, for the team's product requirements. It backed the gap the product is built on:
  they hang up or hand the call to you when they get stuck, and none publicly offers pausing to ask
  you mid-call.
- **Design.** The clickable prototype the team built the app from. It covers the whole flow, each
  screen tagged with its requirement IDs: onboarding and profile, planning a call, the live call
  with pings, and the result and history. ([`frontend/public/prototype/`](frontend/public/prototype/))
- **PC-2 Call templates.** Defined the restaurant and doctor templates in the prototype: the
  questions each asks, with one-tap answer chips. The shared template format and the server code
  that reads it were built from them. ([`docs/template-format.md`](docs/template-format.md))

**Not built:** an LLM-written call summary (part of PO-2) and a notification when the tab is
closed (part of PO-5). After the handoff, the team lead extended the result page (clickable rows,
full width) and added the asked-vs-got rows. Some of my PRs were squash-merged by the lead, so they
appear under the lead's name in the history.

![Call history](docs/images/call-history.jpg)

## Results

**Post-call eval** (`uv run python -m evals.postcall.run`, rules only, no API calls):

| Eval item | Requirement | Result |
|---|---|---|
| 10 Outcome status | PO-1 | 52 / 52 pass |
| 11 Summary accuracy (details shown) | PO-2 | 14 / 14 pass |
| 12 What was shared | PO-3 | 55 / 55 pass |
| 13 Money guardrail | DC-13 | 9 cases written; check not built yet |
| Wrong "booked", "cancelled" or "rescheduled" | | **0** (target 0) |
| Outcome decision time | | P50 0.3 ms, P95 2.2 ms |

For item 11, the agent's open items are its own words, so rules can't judge them: those four checks
are judged in the in-call eval instead.

Three cases are tracked as a known gap rather than hidden: an offer with a date and time ("I can do
7:30") still reads as a confirmation. The cases record the right answer and the report shows them
apart from the pass count.

**Tests** (run 2026-12-27): 1,297 backend tests pass without a database, plus 226 database
tests in CI. All 586 frontend tests pass.

**Caveat:** Every eval call is hand-written or adapted from our own test calls with names changed.
The numbers show the rules match these cases, not how often real businesses would be understood.

## Team

Coco Leung (lead, during-call), Lotto Tsao (pre-call), Steve (onboarding), Siddhi, and Harper Chen
(post-call, competitor research and design), with AI pair-programming (Claude). The full history
is in the commit log.

## Run it

The quickest way is the [online demo](https://hareprchen.github.io/nu-outbound-call-agent/).

**Frontend in demo mode** locally (no backend or keys; every screen runs on fake data):

```bash
git clone https://github.com/HareprChen/nu-outbound-call-agent.git
cd nu-outbound-call-agent/frontend
npm install
npm run dev
```

Open http://localhost:5173: `/` is the chat, `/live` plays a scripted call with a pause, `/history`
shows past calls and opens their result pages. `npm run dev:pages` runs the same build as the
online demo, with the guided tour, at http://localhost:5173/nu-outbound-call-agent/.

**Backend tests and the post-call eval** (Python 3.12 and [uv](https://docs.astral.sh/uv/)):

```bash
cd backend
uv sync
uv run pytest -m "not db" -q           # tests that need no database
uv run python -m evals.postcall.run    # the post-call eval report
```

Running the full stack (Supabase, Vapi, Twilio, DeepSeek) is described in
[backend/README.md](backend/README.md) and [docs/devops.md](docs/devops.md).

## Repository layout

```
backend/              FastAPI app: briefs, calls (pause and ping), post-call, Vapi adapter, webhooks, evals
frontend/             React + Vite web app: pre-call chat, live call, history, result, profile
contracts/            JSON Schemas; generated Python and TypeScript types
supabase/migrations/  Database schema, with row-level security on every table
spikes/vapi/          Vapi probe kit and the first calls from the app
slides/               Pitch deck source (built to GitHub Pages)
docs/                 Requirements, system overview, architecture, status, design notes
```
