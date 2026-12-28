import { useState, type ReactNode } from 'react'
import { navigate } from '../router'
import { PROJECT_URL, REPO_URL, TOUR_STEPS } from './steps'
import './Tour.css'

/**
 * The guided demo layer, for the public demo only. The project page
 * (`site/index.html`, at the GitHub Pages root) answers what this is, who built which part
 * and how well it works; it embeds this app in its Demo section, and this layer walks the
 * visitor through the real screens in four steps.
 *
 * It is on only in the GitHub Pages build (`vite build --mode pages`); the team's app never
 * shows it.
 */
export const TOUR_ENABLED = import.meta.env.MODE === 'pages'

/** True when the project page shows the app in an iframe. */
const EMBEDDED = typeof window !== 'undefined' && window.self !== window.top

/** The app with the demo bar and the step guide around it. */
export function TourLayer({ children }: { children: ReactNode }) {
  // The tour starts on its own when the demo opens on the chat home, its first step.
  const [step, setStep] = useState<number | null>(() =>
    typeof window !== 'undefined' && /\/app\/?$/.test(window.location.pathname) ? 0 : null,
  )

  const goTo = (index: number) => {
    setStep(index)
    navigate(TOUR_STEPS[index].path)
  }

  return (
    <div className="tour-frame">
      <header className="tour-bar">
        <div className="tour-bar-title">
          <strong>Voca</strong>
          <span className="tour-bar-sub">Interactive demo</span>
          <span className="tour-pill">Fake data · no real calls</span>
        </div>
        <nav className="tour-bar-links" aria-label="Demo">
          {EMBEDDED ? (
            <a className="tour-link" href={window.location.href} target="_blank" rel="noreferrer">
              Full screen ↗
            </a>
          ) : (
            <>
              <a className="tour-link" href={PROJECT_URL}>
                Project page
              </a>
              <a className="tour-link" href={REPO_URL} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </>
          )}
          <button type="button" className="tour-link-btn" onClick={() => goTo(0)}>
            {step === null ? 'Start the tour' : 'Restart the tour'}
          </button>
        </nav>
      </header>

      {step !== null && <StepStrip index={step} onGo={goTo} onClose={() => setStep(null)} />}

      <div className="tour-app">{children}</div>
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
          <a className="tour-btn primary" href={`${PROJECT_URL}#results`} target="_top">
            See the results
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
