import { useSyncExternalStore } from 'react'

/**
 * A small router on the browser's History API (no routing library: five screens don't
 * need one). Screens never touch `window.history` themselves: they call `navigate`, and
 * `App.tsx` turns the current address into a screen with `routeOf`.
 *
 * Addresses:
 * - `/`                    chat home (pre-call)
 * - `/live?call=<call_id>` the live call; without `call`, the scripted demo call
 * - `/history`             past calls (`?open=<call_id>` opens one call's result)
 * - `/profile`             the user's own profile and what the agent may share (ON-7)
 *
 * Old addresses from the `?screen=` switcher still work, because notifications already
 * shown and saved links carry them: `/?screen=history`, `/?screen=live&call=<id>` and
 * `/?call=<id>` (see `legacyRoute`).
 *
 * Vercel serves `index.html` for every path (`vercel.json`), so a refresh or a shared link
 * on any of these opens the right screen.
 *
 * The app can also be served under a sub-path (the GitHub Pages demo build sets Vite's
 * `base`). Routes stay base-free everywhere; only the browser address carries the base:
 * `withBase` adds it when navigating and `stripBase` removes it when reading.
 */

export type Route =
  | { name: 'home' }
  | { name: 'live'; callId: string | null }
  | { name: 'history' }
  | { name: 'profile' }

/** The address of a call's live screen. */
export function livePath(callId: string | null): string {
  return callId ? `/live?call=${encodeURIComponent(callId)}` : '/live'
}

/** The address of one call's result (summary and transcript) on the history screen. */
export function resultPath(callId: string): string {
  return `/history?open=${encodeURIComponent(callId)}`
}

/** The sub-path the app is served under, without a trailing slash ('' at the site root). */
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '')

/** The browser address for an app path such as `/history?open=1`. */
export function withBase(path: string): string {
  return BASE + path
}

/** The app path for a browser path: the base removed. */
export function stripBase(pathname: string): string {
  if (BASE && (pathname === BASE || pathname.startsWith(BASE + '/'))) return pathname.slice(BASE.length) || '/'
  return pathname
}

/** The screen for an address. Unknown paths go to the chat home. */
export function routeOf(pathname: string, search: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/live') {
    const callId = new URLSearchParams(search).get('call')?.trim()
    return { name: 'live', callId: callId || null }
  }
  if (path === '/history') return { name: 'history' }
  if (path === '/profile') return { name: 'profile' }
  if (path === '/') return legacyRoute(new URLSearchParams(search))
  return { name: 'home' }
}

/** The screen for an address of the old `?screen=` switcher on `/`. */
function legacyRoute(params: URLSearchParams): Route {
  const screen = params.get('screen')
  if (screen === 'history') return { name: 'history' }
  const callId = params.get('call')?.trim() || null
  if (screen === 'live' || (!screen && callId)) return { name: 'live', callId }
  return { name: 'home' }
}

// pushState doesn't fire `popstate`, so `navigate` tells subscribers itself.
export const NAVIGATED = 'app:navigated'

/** Go to `to` (a path with an optional query). `replace` swaps the current history entry. */
export function navigate(to: string, { replace = false }: { replace?: boolean } = {}): void {
  const address = withBase(to)
  if (address === window.location.pathname + window.location.search) return
  if (replace) window.history.replaceState(null, '', address)
  else window.history.pushState(null, '', address)
  window.dispatchEvent(new Event(NAVIGATED))
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange) // Back and Forward
  window.addEventListener(NAVIGATED, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(NAVIGATED, onChange)
  }
}

function currentAddress(): string {
  return stripBase(window.location.pathname) + window.location.search
}

/** The current route; re-renders on `navigate` and on Back / Forward. */
export function useRoute(): Route {
  const address = useSyncExternalStore(subscribe, currentAddress)
  const queryAt = address.indexOf('?')
  return queryAt < 0 ? routeOf(address, '') : routeOf(address.slice(0, queryAt), address.slice(queryAt))
}
