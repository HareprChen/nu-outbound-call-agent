import { useState, type ReactNode } from 'react'
import { navigate } from '../router'
import { CONTRIBUTION_URL, DECK_URL, REPO_URL, TOUR_STEPS } from './steps'
import './Tour.css'

/**
 * The portfolio layer around the app, for the public demo only: a top bar that says what
 * this is, a welcome card on the first visit, and a four-step guide. It is on only in the
 * GitHub Pages build (`vite build --mode pages`); the team's app never shows it.
 */
export const TOUR_ENABLED = import.meta.env.MODE === 'pages'

const SEEN_KEY = 'voca-demo-welcome-seen'

function seenWelcome(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function markWelcomeSeen(): void {
  try {
    localStorage.setItem(SEEN_KEY, '1')
  } catch {
    // Private mode: the welcome card just shows again next time.
  }
}

/** The app with the demo bar, welcome card and step guide around it. */
export function TourLayer({ children }: { children: ReactNode }) {
  const [welcome, setWelcome] = useState(() => !seenWelcome())
  const [step, setStep] = useState<number | null>(null)

  const goTo = (index: number) => {
    setStep(index)
    navigate(TOUR_STEPS[index].path)
  }
  const closeWelcome = () => {
    markWelcomeSeen()
    setWelcome(false)
  }

  return (
    <div className="tour-frame">
      <header className="tour-bar">
        <div className="tour-bar-title">
          <strong>Voca</strong>
          <span className="tour-bar-sub">Interactive demo</span>
          <span className="tour-pill">Fake data · no real calls</span>
        </div>
        <nav className="tour-bar-links" aria-label="About this project">
          <button type="button" className="tour-link-btn" onClick={() => goTo(0)}>
            1-minute tour
          </button>
          <a href={CONTRIBUTION_URL} target="_blank" rel="noreferrer">
            My part
          </a>
          <a href={DECK_URL} target="_blank" rel="noreferrer">
            Pitch deck
          </a>
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </nav>
      </header>

      {step !== null && !welcome && (
        <StepStrip index={step} onGo={goTo} onClose={() => setStep(null)} />
      )}

      <div className="tour-app">{children}</div>

      {welcome && (
        <Welcome
          onTour={() => {
            closeWelcome()
            goTo(0)
          }}
          onExplore={closeWelcome}
        />
      )}
    </div>
  )
}

function Welcome({ onTour, onExplore }: { onTour: () => void; onExplore: () => void }) {
  return (
    <div className="tour-backdrop" role="dialog" aria-modal="true" aria-labelledby="tour-welcome-title">
      <div className="tour-welcome">
        <p className="tour-eyebrow">Team project · NU Launch Labs · 2026</p>
        <h1 id="tour-welcome-title">An AI agent that makes phone calls for you</h1>
        <p className="tour-lead">
          Voca calls a restaurant or a clinic on your behalf. When the business asks for something
          you didn&rsquo;t cover, it <strong>pauses and asks you</strong> instead of hanging up. After
          the call, you see what you asked for next to what you got.
        </p>
        <div className="tour-mine">
          <span className="tour-badge">My part</span>
          <p>
            I built the <strong>post-call</strong> side: the rules that decide each call&rsquo;s
            outcome, the call history and result API, the history and result screens, and the
            post-call eval suite.
          </p>
        </div>
        <p className="tour-note">
          This demo runs in your browser on fake data. It places no calls and sends nothing.
        </p>
        <div className="tour-actions">
          <button type="button" className="tour-btn primary" onClick={onTour}>
            Take the 1-minute tour
          </button>
          <button type="button" className="tour-btn" onClick={onExplore}>
            Explore on my own
          </button>
        </div>
      </div>
    </div>
  )
}

/** The current tour step, docked under the top bar so it never covers the app. */
function StepStrip({
  index,
  onGo,
  onClose,
}: {
  index: number
  onGo: (index: number) => void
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
          <a className="tour-btn primary" href={CONTRIBUTION_URL} target="_blank" rel="noreferrer">
            See how I built it
          </a>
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
