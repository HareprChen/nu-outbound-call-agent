import { useEffect, useState, type ReactNode } from 'react'
import { navigate } from '../router'
import {
  EVAL_URL,
  HEADLINE_STATS,
  LIMITATIONS,
  MY_PART,
  OUTCOME_RULES,
  PIPELINE,
  RESULTS,
  TEAM,
} from './content'
import { DECK_URL, REPO_URL, TOUR_STEPS } from './steps'
import './Tour.css'

/**
 * The portfolio layer around the app, for the public demo only. It answers an
 * interviewer's questions in the order they ask them:
 *
 * 1. What is this? (3 s): the intro's headline and numbers.
 * 2. Which part did you build? (10 s): the "My part" card right under them.
 * 3. Does it work? (30 s): the guided tour through the real screens.
 * 4. How does it work, and how well? (only if interested): the "How it works" sheet.
 *
 * It is on only in the GitHub Pages build (`vite build --mode pages`); the team's app never
 * shows it.
 */
export const TOUR_ENABLED = import.meta.env.MODE === 'pages'

const SEEN_KEY = 'voca-demo-intro-seen'

function seenIntro(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function markIntroSeen(): void {
  try {
    localStorage.setItem(SEEN_KEY, '1')
  } catch {
    // Private mode: the intro just shows again next time.
  }
}

type Panel = 'intro' | 'how' | null

/** The app with the demo bar, intro, step guide and "How it works" sheet around it. */
export function TourLayer({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel>(() => (seenIntro() ? null : 'intro'))
  const [step, setStep] = useState<number | null>(null)

  const goTo = (index: number) => {
    setPanel(null)
    setStep(index)
    navigate(TOUR_STEPS[index].path)
  }
  const closePanel = () => {
    markIntroSeen()
    setPanel(null)
  }

  useEffect(() => {
    if (panel === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePanel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [panel])

  return (
    <div className="tour-frame">
      <header className="tour-bar">
        <button type="button" className="tour-bar-title" onClick={() => setPanel('intro')}>
          <strong>Voca</strong>
          <span className="tour-bar-sub">Interactive demo</span>
          <span className="tour-pill">Fake data · no real calls</span>
        </button>
        <nav className="tour-bar-links" aria-label="About this project">
          <button type="button" className="tour-link" onClick={() => setPanel('intro')}>
            My part
          </button>
          <button type="button" className="tour-link" onClick={() => setPanel('how')}>
            How it works
          </button>
          <a className="tour-link" href={DECK_URL} target="_blank" rel="noreferrer">
            Pitch deck
          </a>
          <a className="tour-link" href={REPO_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <button type="button" className="tour-link-btn" onClick={() => goTo(0)}>
            1-minute tour
          </button>
        </nav>
      </header>

      {step !== null && panel === null && (
        <StepStrip
          index={step}
          onGo={goTo}
          onHow={() => setPanel('how')}
          onClose={() => setStep(null)}
        />
      )}

      <div className="tour-app">{children}</div>

      {panel === 'intro' && (
        <Intro
          onTour={() => {
            markIntroSeen()
            goTo(0)
          }}
          onHow={() => {
            markIntroSeen()
            setPanel('how')
          }}
          onExplore={closePanel}
        />
      )}
      {panel === 'how' && <HowItWorks onTour={() => goTo(0)} onClose={closePanel} />}
    </div>
  )
}

/** Questions 1 and 2: what this is, the numbers, and my part. Then the way into question 3. */
function Intro({ onTour, onHow, onExplore }: { onTour: () => void; onHow: () => void; onExplore: () => void }) {
  return (
    <div className="tour-backdrop" role="dialog" aria-modal="true" aria-labelledby="tour-intro-title">
      <div className="tour-intro">
        <button type="button" className="tour-close tour-intro-close" onClick={onExplore} aria-label="Close">
          ×
        </button>
        <p className="tour-eyebrow">NU Launch Labs · Northeastern University · team of four · Dec 2026</p>
        <h1 id="tour-intro-title">An AI agent that makes phone calls for you, and asks you instead of hanging up</h1>
        <p className="tour-lead">
          Voca books or moves a table or an appointment for you. When the business asks for something you
          didn&rsquo;t cover, the agent says &ldquo;one moment&rdquo; and pings you. After the call you see what you
          asked for next to what you got.
        </p>

        <ul className="tour-stats">
          {HEADLINE_STATS.map((stat) => (
            <li key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </li>
          ))}
        </ul>

        <section className="tour-mine" aria-label="My part">
          <div className="tour-mine-head">
            <span className="tour-avatar" aria-hidden="true">
              HC
            </span>
            <div>
              <p className="tour-mine-title">My part</p>
              <p className="tour-mine-sub">Harper Chen · owned post-call (everything after the business hangs up), competitor research and design</p>
            </div>
          </div>
          <ul>
            {MY_PART.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <div className="tour-actions">
          <button type="button" className="tour-btn primary" onClick={onTour}>
            Try it: 1-minute tour
          </button>
          <button type="button" className="tour-btn" onClick={onHow}>
            How it works &amp; results
          </button>
          <button type="button" className="tour-text-btn" onClick={onExplore}>
            Explore on my own
          </button>
        </div>
        <p className="tour-note">Runs in your browser on fake data. It places no calls and sends nothing.</p>
      </div>
    </div>
  )
}

/** Question 4: how it works, the rules, the results and what they don't show. */
function HowItWorks({ onTour, onClose }: { onTour: () => void; onClose: () => void }) {
  return (
    <div className="tour-backdrop" role="dialog" aria-modal="true" aria-labelledby="tour-how-title">
      <div className="tour-sheet">
        <header className="tour-sheet-head">
          <h1 id="tour-how-title">How it works</h1>
          <button type="button" className="tour-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>

        <section>
          <h2>A call, start to finish</h2>
          <ol className="tour-pipeline">
            {PIPELINE.map((row) => (
              <li key={row.stage} className={row.mine ? 'mine' : undefined}>
                <span className="tour-stage">{row.stage}</span>
                <p>
                  {row.what}
                  {row.mine && <span className="tour-badge">My part</span>}
                </p>
              </li>
            ))}
          </ol>
          <p className="tour-small">
            FastAPI on Railway, React + Vite on Vercel, Supabase (Postgres, Auth, Realtime) with row-level security
            on every table, JSON Schema contracts shared by Python and TypeScript.
          </p>
        </section>

        <section>
          <h2>How the outcome is decided</h2>
          <p className="tour-small">
            The agent reports what it thinks happened. Rules then check that claim against the transcript, because
            telling someone &ldquo;you&rsquo;re booked&rdquo; when they aren&rsquo;t is the worst failure.
          </p>
          <ul className="tour-list">
            {OUTCOME_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Results: the post-call evaluation I owned</h2>
          <table className="tour-table">
            <thead>
              <tr>
                <th scope="col">Post-call eval item (55 calls, rules only)</th>
                <th scope="col">Result</th>
              </tr>
            </thead>
            <tbody>
              {RESULTS.map((row) => (
                <tr key={row.check}>
                  <td>{row.check}</td>
                  <td>{row.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="tour-small">
            Plus 1,297 backend tests without a database, 226 database tests in CI and 586 frontend tests. The in-call
            agent has its own eval history:{' '}
            <a href={EVAL_URL} target="_blank" rel="noreferrer">
              eval history page
            </a>
            .
          </p>
        </section>

        <section>
          <h2>What these results don&rsquo;t show</h2>
          <ul className="tour-list">
            {LIMITATIONS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Team</h2>
          <p className="tour-small">{TEAM} Full history is in the commit log.</p>
        </section>

        <div className="tour-actions">
          <button type="button" className="tour-btn primary" onClick={onTour}>
            Try it: 1-minute tour
          </button>
          <a className="tour-btn" href={REPO_URL} target="_blank" rel="noreferrer">
            Code on GitHub
          </a>
        </div>
      </div>
    </div>
  )
}

/** The current tour step, docked under the top bar so it never covers the app. */
function StepStrip({
  index,
  onGo,
  onHow,
  onClose,
}: {
  index: number
  onGo: (index: number) => void
  onHow: () => void
  onClose: () => void
}) {
  const step = TOUR_STEPS[index]
  const last = index === TOUR_STEPS.length - 1
  return (
    <section className="tour-step" aria-label="Tour" aria-live="polite">
      <div className="tour-step-meta">
        <span className="tour-step-count">
          Step {index + 1} of {TOUR_STEPS.length}
        </span>
        <div className="tour-dots" aria-hidden="true">
          {TOUR_STEPS.map((s, i) => (
            <span key={s.path} className={i === index ? 'on' : undefined} />
          ))}
        </div>
      </div>
      <div className="tour-step-text">
        <h2>
          {step.title}
          {step.mine && <span className="tour-badge">Built by me</span>}
        </h2>
        <p>{step.body}</p>
        <p className="tour-try">
          <strong>Try:</strong> {step.tryThis}
        </p>
      </div>
      <div className="tour-actions">
        {index > 0 && (
          <button type="button" className="tour-btn" onClick={() => onGo(index - 1)}>
            Back
          </button>
        )}
        {last ? (
          <button type="button" className="tour-btn primary" onClick={onHow}>
            How it works
          </button>
        ) : (
          <button type="button" className="tour-btn primary" onClick={() => onGo(index + 1)}>
            Next
          </button>
        )}
        <button type="button" className="tour-close" onClick={onClose} aria-label="Close the tour">
          ×
        </button>
      </div>
    </section>
  )
}
