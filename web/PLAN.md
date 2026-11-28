# ASql Roma Cinema: web frontend plan

## Context
The backend (MySQL + FastAPI under `/api`) is finished. This adds a demo web UI in `web/` for the ~10-minute live presentation. It mirrors the required client and admin menus from the course brief (Step 5), and the required error cases (Step 7) show up visibly in the UI. The look is a dark, poster-led "ASql Roma Cinema" site, inspired by Letterboxd in mood only. It's demo polish: the simplest working code, desktop browser only, no tests, no TypeScript. Every file changed is under `web/`.

Decisions confirmed with you:
- Replace the existing TS/Tailwind/shadcn/react-query/bun scaffold (commit f48e710, Riccardo's) with plain JS and npm. Tell Riccardo.
- Hand-written CSS, no UI library.
- Client pages show only data the API returns. Movie details are a GAP.
- Posters come from a one-off script that uses your TMDB v3 API key (`TMDB_API_KEY` in the git-ignored `web/.env.local`, sent as the `api_key` query parameter, never printed or committed).

After approval, this plan is copied to `web/PLAN.md` (first commit).

## What I found
- **Endpoints** (live `openapi.json` matches `api/routes/*.py`). Auth is a signed session cookie (Starlette `SessionMiddleware`) holding `{id, role, name}`. No session gives 401 "Please log in."; the wrong role gives 403 "Only clients can do this." or "Only administrators can do this."; domain `ValueError`s become 400 `{detail: "<message>"}`; pydantic body errors are 422 with `detail` as an array.

| Method | Path | Auth | Body / query | Response |
|---|---|---|---|---|
| POST | /api/auth/login | none | `{email, password}` | `{id, role, name}` (name null for admin); 401 "Invalid email or password." |
| POST | /api/auth/logout | none | – | 204 |
| GET | /api/auth/me | user | – | `{id, role, name}` / 401 |
| GET | /api/screenings | client | `?title&genre&language&day=YYYY-MM-DD&start_time=HH:MM` | `[{id, title, theater_id, starts_at, language, ticket_price, available_seats, supports_3d, has_enhanced_sound}]` (upcoming only; booleans come as 0/1) |
| GET | /api/genres, /api/languages | client | – | `["name", …]` |
| GET | /api/purchases | client | – | `[{id, purchased_at, title, theater_id, starts_at, language, num_tickets, total_amount, card_type, card_last_digits}]` |
| POST | /api/purchases | client | `{screening_id, payment_method_id, num_tickets}` | 201 `{id, num_tickets, total_amount}`; 400 "Not enough seats: N left…", "Invalid payment method.", "already started" |
| GET | /api/payment-methods | client | – | `[{id, type, card_number:"**** 1234", billing_address}]` |
| POST | /api/payment-methods | client | `{type, card_number, billing_address?}` | 201 `{id}`; 400 "Invalid card number." / "must be credit or debit" / "already registered" |
| DELETE | /api/payment-methods/{id} | client | – | 204; 400 "…used for a purchase and can't be removed." |
| POST | /api/recommendations | client | `{description}` | `[{id, title, similarity}]` × 3; 400 on empty text |
| GET | /api/admin/movies | admin | – | `[{id, title, running_time_minutes}]` |
| GET | /api/admin/movies/{id}/languages | admin | – | `["English", …]` |
| GET | /api/admin/theaters | admin | – | `[{id, max_occupancy, supports_3d, has_enhanced_sound}]` |
| GET | /api/admin/screenings | admin | – | `[{id, title, theater_id, language, starts_at, ends_at}]` (upcoming) |
| POST | /api/admin/screenings | admin | `{movie_id, theater_id, language, starts_at}` | 201 `{id}`; 400 wrong language / outside opening hours / "Theater N is busy (…)" / must be in the future |
| GET | /api/admin/capacity | admin | – | `[{id, title, theater_id, starts_at, tickets_sold, max_occupancy, remaining_seats, occupancy_percent}]` (upcoming) |
| GET | /api/admin/analytics | admin | – | `[{title, screenings, tickets_sold, average_occupancy_percent, revenue}]` per movie |

- **No poster data** anywhere: no poster_path and no tmdb_id in the DB or API. The movie metadata in `data.sql` was copied from TMDB, so title + release year lookups should match cleanly.
- Screenings and purchases have **no movie_id**, only `title`. Posters are therefore looked up by title, or by id for recommendations.

## Feature → endpoint mapping

| UI element | Endpoint(s) | Fields used |
|---|---|---|
| Login + role redirect | POST /auth/login, GET /auth/me | role, name |
| Logout (header, every page) | POST /auth/logout | – |
| Search screenings (filters) | GET /screenings, /genres, /languages | title, genre, language, day, start_time |
| Screening results (posters + showtimes) | GET /screenings | title, theater_id, starts_at, language, ticket_price, available_seats, supports_3d, has_enhanced_sound |
| Buy tickets | GET /payment-methods, POST /purchases | id; response total_amount. The preview total is ticket_price × n, using the price the API returned |
| Previous purchases | GET /purchases | all returned fields |
| Manage payment methods | GET/POST/DELETE /payment-methods | type, card_number (masked), billing_address |
| Recommendations | POST /recommendations | id, title, similarity (shown as the raw cosine similarity, e.g. "Similarity 0.62"). Each result links to `/screenings?title=…` |
| KPI: Total revenue | GET /admin/analytics | Σ revenue |
| KPI: Tickets sold | GET /admin/analytics | Σ tickets_sold |
| KPI: Upcoming screenings today | GET /admin/screenings | count where starts_at is today (the backend lists only upcoming ones, so the label says "still to start today") |
| KPI: Upcoming seats sold | GET /admin/capacity | Σ tickets_sold / Σ max_occupancy |
| Chart: Revenue by movie (bar) | GET /admin/analytics | title, revenue |
| Chart: Avg occupancy by movie, past screenings (bar) | GET /admin/analytics | title, average_occupancy_percent (null values skipped) |
| Schedule + capacity table | GET /admin/screenings + /admin/capacity, joined by id | starts_at, ends_at, title, theater_id, language, tickets_sold/max_occupancy, remaining_seats, occupancy_percent |
| Add screening modal | GET /admin/movies, /admin/movies/{id}/languages, /admin/theaters; POST /admin/screenings | form + `detail` errors |

### GAP / not built (no backing endpoint, so left out entirely)
- Movie details for clients (description, genres, release date, running time, original language). No client endpoint returns them.
- A "browse all films" page for clients. There's no client movie-list endpoint.
- Movie id on screenings and purchases. Posters are matched by title instead; this works because the titles are unique in the seed.
- An overall average-occupancy KPI for past screenings. The API only has per-movie averages, and a correct overall figure would need per-screening past data. It's shown per movie in a chart instead.
- Revenue by theater, by day, or over time. No endpoint exists.
- Admin views of clients or of all purchases; editing or deleting screenings; sign-up. None of these exist.
- Seat selection. The DB has no assigned seats (by design, per the README), and the client API doesn't return theater size, so a seat map would be invented data.
- The "wrong language" error can still be shown: the language field in the add-screening modal is a text input with suggestions, not a locked select.

## Folder structure (`web/`)
```
web/
  .gitignore            node_modules/, dist/, reference/, .env.local, *.local
  PLAN.md  README.md    (how to run, posters script, TMDB credit)
  index.html            <title>ASql Roma Cinema</title>
  package.json  vite.config.js
  public/favicon.svg    our own "AR" monogram
  public/posters/<movieId>.jpg
  scripts/fetch-posters.mjs   one-off TMDB lookup + download (Node, no deps)
  src/
    main.jsx  App.jsx         router + routes
    api.js                    fetch helper (JSON, credentials, error → message)
    auth.jsx                  AuthContext: user, login, logout, <RequireUser>
    posters.json  posters.js  id → {title, year, tmdb_id, file}; posterFor(id|title)
    format.js                 money (€), date/time formatting
    styles.css                tokens + all component styles
    components/ Header.jsx Footer.jsx Logo.jsx Poster.jsx Modal.jsx ErrorMessage.jsx
    pages/ Login.jsx Screenings.jsx BuyTicketsModal.jsx Purchases.jsx
           PaymentMethods.jsx Recommendations.jsx
    pages/admin/ Dashboard.jsx KpiCards.jsx Charts.jsx ScheduleTable.jsx AddScreeningModal.jsx
```

## Routing & auth flow
- `react-router` routes: `/login`, `/screenings` (client home), `/purchases`, `/payment-methods`, `/recommendations`, `/admin`. `/` and unknown paths redirect by role.
- On startup `AuthContext` calls GET `/auth/me`. 200 sets the user; 401 means logged out. A short "loading" state avoids flicker.
- Login: POST `/auth/login`. On success, admins go to `/admin` and clients to `/screenings`. On failure the backend message appears under the form.
- `<RequireUser>` sends anyone without a session to `/login`. There's deliberately **no** frontend role blocking: if a client opens `/admin`, the dashboard calls the admin endpoints, gets 403, and shows the backend's message "Only administrators can do this." with a link home. That shows the backend enforcing roles, which is the point of the demo. The nav only offers the links that match the user's role.
- `api.js`: `fetch('/api'+path, {credentials:'same-origin', headers JSON})`. When the response isn't ok it throws `Error(message)` with a `status`. The message is `detail` if it's a string, or the joined `msg` values of a 422 array. On a 401 from anything other than `/auth/login`, it calls an `onUnauthorized` hook that clears the user and redirects to `/login` with "Your session expired, please log in."
- Logout: a button in the header (every page) calls POST `/auth/logout`, clears the user and goes to `/login`.

## Vite proxy
```js
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://127.0.0.1:8000' } },
})
```
This makes the browser see a single origin, so the session cookie just works. No CORS and no backend change needed.

## Dependencies
- `react`, `react-dom`, `vite`, `@vitejs/plugin-react`: the base.
- `react-router`: routes and redirects.
- `recharts`: the two admin bar charts.
- `@fontsource/cinzel`, `@fontsource-variable/manrope`: self-hosted fonts, so the demo works offline.
- Nothing else: no CSS framework, no state library, no form library.

## Visual design (our own)
**Palette: "Roman evening", warm instead of cool**

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#15110F` | page (warm near-black) |
| `--surface` | `#211A17` | cards, nav, modals |
| `--surface-2` | `#2C231F` | inputs, table stripes |
| `--line` | `#3D312B` | borders, dividers |
| `--text` | `#F3EADF` | ivory body text |
| `--muted` | `#A6978A` | secondary text |
| `--accent` | `#C2412D` | Pompeian red: primary buttons, active nav, chart bars |
| `--gold` | `#D9A441` | Roman gold: logo rule, KPI values, "nearly full" |
| `--danger` | `#E5534B` | errors, "sold out" |
| `--ok` | `#8FAE8B` | muted sage, success toasts only |

**Fonts:** Cinzel (Roman inscription capitals) for the logo and section headings. Manrope for UI and body text.

**Logo (text only):** "ASQL ROMA" in Cinzel with wide tracking, a thin gold rule, and "CINEMA" in small caps underneath. Favicon: an "AR" monogram in red and gold.

**Layout:**
- Client: top bar with the logo on the left and nav pills on the right (Screenings · Recommendations · My tickets · Payment methods · Name · Log out).
- The screenings page has a filter bar card, then a grid of movies: one poster per movie (2:3 ratio, 8px radius, warm shadow). Under each poster, "ticket stub" chips list its showtimes (time · date · language · 3D/sound badges · €price · seats left). Clicking a chip opens the buy modal.
- Admin: fixed left sidebar (Overview / Analytics / Schedule anchors, Log out), KPI cards with gold numbers, two charts, then the schedule table with progress bars. "+ Add screening" in the top right opens the modal.

**How it differs from Letterboxd:**
- Warm brown-black base with red/gold instead of cool blue-grey with green/orange/blue.
- Roman-capital serif display font instead of their sans logo and editorial serif titles.
- No hero backdrop, no three-dot mark, no stats row under posters, no uppercase "BROWSE BY" bar.
- Posters are grouped with showtime stubs (a ticketing layout, not a diary layout).
- Admin uses a sidebar dashboard, which Letterboxd doesn't have.
- None of their wording, icons, or images are used.

## Posters
1. I write `src/posters.json` by hand with `{id, title, year}` for the 30 movies, copied from `data.sql` (read-only).
2. `scripts/fetch-posters.mjs` (run as `node scripts/fetch-posters.mjs` from `web/`) reads `TMDB_API_KEY` (a v3 key) from `web/.env.local` and passes it as the `api_key` query parameter. It searches TMDB `/3/search/movie?api_key=…&query=title&primary_release_year=year`. A match is accepted only if the normalised title (or `original_title`) matches exactly and the release year matches. Accepted matches get `tmdb_id` and `poster_path` written into the JSON, and `w342` images are downloaded to `public/posters/<id>.jpg`. Anything uncertain is printed instead of guessed, and **I'll show you that list before using it**.
3. `posterFor(idOrTitle)` returns `/posters/<id>.jpg`. `<Poster>` falls back to a styled dark card with the title in Cinzel if the file is missing or the image fails to load.
4. The footer credit appears on every page: "Movie data and images from TMDB. This product uses TMDB but is not endorsed or certified by TMDB."
5. The key stays in `web/.env.local`, which is already git-ignored. The new `web/.gitignore` keeps `.env.local` (and `*.local`). The script never prints, logs, or writes the key, and error output strips request URLs so the key can't leak through a printed URL. I never print it either.

## Error cases in the UI
`<ErrorMessage>` is a red-bordered inline box showing the backend `detail` text. Nothing throws to a blank page.

| Case | Where | What shows |
|---|---|---|
| Invalid login | Login form | "Invalid email or password." under the button; fields keep their values |
| Invalid payment method | Payment methods add form | "Invalid card number." / "…already registered." / "…can't be removed." (on delete) inline. Buying with no cards shows a link to add one |
| More tickets than available | Buy modal (the input isn't clamped to available seats, so the error can be demoed) | "Not enough seats: N left for this screening." in the modal |
| Invalid / overlapping screening | Add-screening modal | "The movie is not available in X." / "…outside the opening hours…" / "Theater N is busy (…)" / "must start in the future" inline; 422 errors for missing fields are readable too |
| Client opening admin pages | `/admin` as a client | Dashboard shows "Only administrators can do this." plus a "Back to screenings" link |
| Session lost (401) | anywhere | redirect to login with a message |

## Build order (each step: test in browser → `git status` shows only `web/` → commit)
1. **Reset scaffold.** Remove the TS/Tailwind/shadcn/bun files. Add JS Vite with npm, `vite.config.js` proxy, `.gitignore` (+ `reference/`), `index.html` title, `styles.css` tokens, fonts, `Logo`, `Header`, `Footer`, `api.js`. Add `PLAN.md`. *Test:* `npm run dev` shows a branded empty shell.
2. **Login + auth + logout.** AuthContext, `RequireUser`, role redirect, 401 handling. *Test:* client and admin logins land on the right pages; wrong password shows the error; logout works.
3. **Posters.** `posters.json`, script, `<Poster>` with fallback. Uses `TMDB_API_KEY` from `web/.env.local`, and I'll stop to show uncertain matches. *Test:* a temporary check renders all 30 posters (removed before commit) or the fallback.
4. **Screenings search.** Filters + grouped poster grid with showtime stubs. *Test:* filter combinations.
5. **Buy tickets modal.** *Test:* buy 1 ticket; seats drop. Ask for 2 on screening 9 → "Not enough seats".
6. **Payment methods.** List / add / remove. *Test:* bad Luhn number, duplicate card, removing a used card.
7. **Purchases.** *Test:* the new purchase appears on top.
8. **Recommendations.** *Test:* the "science-fiction about space" prompt returns 3 posters; the loading state covers the first, slow model load.
9. **Admin dashboard: KPIs + schedule/capacity table** with sidebar. *Test:* numbers match the CLI; screening 9 highlighted; client on `/admin` sees the 403 message.
10. **Charts.** Load the `dataviz` skill before writing chart code. *Test:* revenue and occupancy bars render.
11. **Add-screening modal.** *Test:* a valid add appears in the table; wrong language, 09:00 start, and overlapping cases each show their message.
12. **`web/README.md`** (setup, test accounts, posters script, credit) and a final click-through of every demo flow.

Commits go on the `frontend` branch only, with nothing pushed. No code comments (AGENTS.md).

## Verification
- Backend running (`docker compose up -d`, `uv run uvicorn api.main:app --reload`), then `cd web && npm install && npm run dev`.
- Walk through: client login → search → buy → over-buy error → purchases → add an invalid card → recommendations → log out. Then admin login → KPIs, charts, table → add valid, wrong-language, out-of-hours and overlapping screenings → log out. Then as a client, open `/admin` and check the 403 message.
- `npm run build` succeeds.
- Before every commit, `git status` / `git diff --stat` shows only `web/` paths.
