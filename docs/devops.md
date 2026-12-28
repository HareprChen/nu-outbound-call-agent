# DevOps flow

How the project is checked and deployed. The running pieces are Vercel (frontend), Railway (backend), hosted Supabase, Vapi with a Twilio number, and GitHub Pages for the project page with the interactive demo, the eval history page and the pitch deck.

## Checks

| CI job | Local command | What it catches | Runs on |
| --- | --- | --- | --- |
| Hygiene and secret scan | `make hygiene secrets` | Leaked keys in the history of HEAD (main plus the PR), private keys, broken YAML/TOML/JSON, invalid workflows, merge markers, files over 1 MB, whitespace | Every PR and push to `main` |
| Lint, test, build | `make lint test build` | Each subproject's own checks, through its Makefile | Every PR and push to `main` |
| Database migrations | `make db-check` | Migrations that don't apply from scratch, schema lint errors, public tables without row-level security, plus the backend's database tests and the Realtime smoke check | PRs and pushes to `main` that touch `supabase/`, `backend/`, `contracts/`, the database scripts, `frontend/scripts/`, the frontend package files or `ci.yml` |
| PR title | none | PR titles not in Conventional Commits format | Every PR |

The git hooks installed by `make setup` run the hygiene checks on each commit, so most problems never reach CI.

## Plugging in the stack

Four subprojects have a `Makefile` with `lint`, `test` and `build`: `contracts/`, `backend/` (Python 3.12 + FastAPI, uv), `frontend/` (React + Vite, npm) and `spikes/vapi/`. The backend and frontend also have a toolchain setup in the `build` job of `.github/workflows/ci.yml` and an `.env.example`. If you add another subproject, repeat the same steps:

1. Add a `Makefile` in that folder with `lint`, `test` and `build` targets, and add the folder to `SUBPROJECTS` in the root `Makefile`. The root `make lint test build` and CI then run it.
2. Add the toolchain setup (for example `actions/setup-node` or `actions/setup-python` with dependency caching) to the `build` job in `.github/workflows/ci.yml`.
3. Add the language's formatter and linter to `.pre-commit-config.yaml`.
4. Add `.env.example` with every variable name the app reads, and no values.

The `database` job also runs the backend's database tests and the Realtime smoke check (`make -C backend realtime-smoke`) against the local Supabase stack. If that step fails, the job prints the last 200 lines of the Realtime container log.

## Frontend deploys (Vercel)

Vercel's GitHub integration builds `frontend/`. Every merge to `main` goes to production, and every PR gets its own preview URL posted on the PR. The Vercel project is on the Hobby plan, so previews only build for commits by members of the Vercel team. For anyone else, Vercel posts a "not a member of this team" comment and skips the preview. CI still runs, so review those PRs from the diff or a local checkout. There's no workflow file for this; it's set up in the Vercel dashboard:

- Root directory: `frontend` (Vite is detected automatically)
- Environment variables, for Production and Preview: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and `VITE_API_URL` (the Railway URL). Leave `VITE_LIVE_CALL_SOURCE` and `VITE_HISTORY_SOURCE` unset: the live and history screens use real data whenever `VITE_API_URL` is set, and either flag set to `fake` keeps the demo data. Vite inlines these at build time, so redeploy after changing them.
- `frontend/vercel.json` sends every path to `index.html`, so `/live`, `/history` and `/profile` survive a refresh or a shared link.
- The Supabase project needs anonymous sign-ins enabled (dashboard: Authentication, then Sign In / Providers): the app has no sign-in screen and signs each browser in anonymously. `supabase/config.toml` has the same switch for the local stack.
- No auth email is sent: the profile (name, calling name, phone, email) is collected on the first visit and the email is stored unverified (ON-3, ON-8). Anonymous sign-ins on is the only auth setting the hosted project needs; its email templates and SMTP don't matter. The email-code sign-in from #72/#73 was retired because hosted Supabase only lets projects with custom SMTP edit the templates that would carry the code; `supabase/templates/` and the `current_permanent_user` dependency are kept for when that returns.

## Backend deploys (Railway)

The backend is a Railway service built from `backend/`. Like Vercel, there's no workflow file; it's set up in the Railway dashboard:

- Root directory: `backend`. The start command and health check are in `backend/railway.toml`. The start command runs `uv run --no-dev`, so the container installs only the runtime packages, never the dev group (pytest, ruff, mypy).
- Environment variables: every name in `backend/.env.example`. In production:
  - `DATABASE_URL`: the Supabase **session pooler** URI (port 5432). The direct host is IPv6 only and Railway can't reach it.
  - `SUPABASE_URL`, plus `SUPABASE_JWT_SECRET` only for legacy HS256 tokens (newer projects are verified through the JWKS).
  - `CORS_ORIGINS` with the Vercel production origin, and `CORS_ORIGIN_REGEX` for its preview URLs: `^https://nu-outbound-call-agent-fron[a-z0-9-]*\.vercel\.app$` (Vercel shortens the project name in preview hostnames).
  - `VOICE_PLATFORM=vapi`, `VAPI_API_KEY`, `VAPI_PHONE_NUMBER_ID`, `VAPI_WEBHOOK_SECRET`, and `PUBLIC_BASE_URL`, the service's own `https://` origin. If any is missing, `POST /calls` answers 503 `calls_not_configured`.
  - `CALL_DESTINATION_ALLOWLIST`: the test and demo phones in E.164, as a JSON list. Other numbers get 422 `destination_not_allowed`. Never commit the numbers.
  - `DEEPSEEK_API_KEY` for the custom-goal step; `DEEPSEEK_MODEL` defaults to `deepseek-flash`.
- Deploys follow `main`. Railway's "Deployment successful" only means the build and deploy steps finished, not that the app started; check the deploy log for `Uvicorn running` and `/health` for 200.

## Voice (Vapi and Twilio)

- A Twilio number is imported into Vapi as a phone number; its id is `VAPI_PHONE_NUMBER_ID`.
- Nothing needs setting in Vapi for webhooks: each call's assistant carries the server URL (`PUBLIC_BASE_URL` + `/webhooks/vapi`) and the `X-Vapi-Secret` header.
- Vapi has no DeepSeek keys of its own. Connect the team's DeepSeek key under Vapi **Integrations** (a `deep-seek` credential), or the agent has no model and the call fails with a DeepSeek 401. Update it there whenever the key is rotated.

## GitHub Pages

The `gh-pages` branch holds four pages. There is no workflow; all are pushed by hand, and all are public, so they must use fake data only.

- **Project page** (the site root, https://hareprchen.github.io/nu-outbound-call-agent/): static HTML and CSS in `site/`, with the demo embedded in an iframe.
- **Interactive demo** (`app/`): `npm run build:pages` in `frontend/` builds the app in demo mode with the guided tour (`src/tour/`) under the `/nu-outbound-call-agent/app/` base, plus a `404.html` copy that goes to the site root so deep links such as `/app/history` load the app.
- `scripts/build-pages.sh PATH` builds both into a `gh-pages` checkout and keeps `deck/` and `evals/`. Use a separate worktree (`git worktree add ../ghp gh-pages`): the branch has no `.gitignore`, so checking it out over `main` picks up `node_modules`.
- **In-call eval history:** `make -C backend eval-incall-publish` rebuilds it and commits it to `gh-pages` as `evals/index.html`. Run it after judging an eval run.
- **Demo deck:** `python3 slides/build_page.py OUT.html`, then commit the file to `deck/index.html` on `gh-pages`. It is served at https://hareprchen.github.io/nu-outbound-call-agent/deck/. See [slides/README.md](../slides/README.md).
