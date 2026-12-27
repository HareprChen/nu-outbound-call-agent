import { PrecallDemo } from './PrecallDemo'
import { LiveCallDemo } from './LiveCallDemo'
import { HistoryDemo } from './HistoryDemo'
import { ProfileScreen } from './profile/ProfileScreen'
import { livePath, navigate, useRoute, type Route } from './router'
import { AppShell } from './shell/AppShell'
import { TOUR_ENABLED, TourLayer } from './tour/Tour'

/** The screen for a route (see `router.ts` for the routes). */
function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'live':
      // Keyed by call, so opening another call starts a fresh live screen.
      return <LiveCallDemo key={route.callId ?? 'demo'} callId={route.callId} />
    case 'history':
      return <HistoryDemo />
    case 'profile':
      return <ProfileScreen />
    case 'home':
      return <PrecallDemo onCallStarted={(callId) => navigate(livePath(callId))} />
  }
}

/** Picks the screen for the current address and puts it in the app layout with the sidebar. */
function App() {
  const route = useRoute()
  const app = (
    <AppShell route={route}>
      <Screen route={route} />
    </AppShell>
  )
  // The public demo (GitHub Pages build) adds a top bar, a welcome card and a guided tour.
  return TOUR_ENABLED ? <TourLayer>{app}</TourLayer> : app
}

export default App
