# ASql Roma Cinema – Web Frontend

A React + Vite web interface for the movie ticketing system, used for the live presentation. It calls the existing FastAPI backend under `/api` and adds no backend logic of its own: every number and message shown comes from the API. The command-line application remains the required interface; this frontend is an optional addition.

## Running

The backend must be running first (see the main [README](../README.md)):

```sh
docker compose up -d
uv run uvicorn api.main:app --reload
```

Then, with Node.js 20.19+ or 22.12+:

```sh
cd web
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` to `http://127.0.0.1:8000`, so the browser and the API share one origin and the session cookie works without CORS.

### Test accounts

| Role | Email | Password |
| --- | --- | --- |
| Client | `giulia.rossi@example.com` (or any client in `data.sql`) | `cinema123` |
| Administrator | `admin@example.com` | `asqlroma` |

## Features

The role is read from the backend after login: clients land on the screenings page and administrators on the dashboard.

| Page | What it does | Endpoints |
| --- | --- | --- |
| Login | Email and password, then a role-based redirect | `POST /auth/login`, `GET /auth/me`, `POST /auth/logout` |
| Screenings | Search upcoming screenings by title, genre, language, date and start time; each movie is shown with its poster and showtimes (theater, language, 3D, enhanced sound, price, available seats) | `GET /screenings`, `/genres`, `/languages` |
| Buy tickets | Modal opened from a showtime: payment method, number of tickets, total | `GET /payment-methods`, `POST /purchases` |
| My tickets | Previous purchases, newest first | `GET /purchases` |
| Payment methods | List, add and remove cards | `GET`, `POST`, `DELETE /payment-methods` |
| Recommendations | Describe what you want to watch and get the three most similar movies with their cosine similarity | `POST /recommendations` |
| Admin dashboard | KPI cards, revenue and occupancy charts, the upcoming schedule with remaining capacity, and an add screening form | `GET /admin/analytics`, `/admin/screenings`, `/admin/capacity`, `/admin/movies`, `/admin/movies/{id}/languages`, `/admin/theaters`, `POST /admin/screenings` |

### Error cases

Errors are shown inline with the backend's own message:

| Case | How to show it |
| --- | --- |
| Invalid login | Log in with a wrong password |
| Invalid payment method | Add a card number that fails the Luhn check (e.g. `4111111111111112`), or remove a card already used for a purchase |
| More tickets than available | Ask for 2 tickets for Arrival (screening 9, 1 seat left) |
| Invalid or overlapping screening | In Add screening, type a language the movie is not available in, start before 10:00, end after 23:59, or overlap another screening in the same theater |
| Client accessing admin pages | Log in as a client and open http://localhost:5173/admin |

## Demo notes

- Buying tickets, adding cards and adding screenings write to the local `cinema` database like the CLI does. Re-seed before the presentation with `docker compose down -v`, `docker compose up -d` and `uv run cinema embed`.
- Keep screening 9 at 9 of 10 tickets sold for the concurrency test: do not buy its last seat in the browser.
- The first recommendation after starting the API takes several seconds while the embedding model loads; run one before presenting.

## Movie posters

Posters are the official TMDB posters, stored in `public/posters/<movie id>.jpg` so the demo works offline, with the mapping in `src/posters.json`. Titles without a poster fall back to a styled title card. Screenings and purchases do not include a movie id, so posters are matched by title there.

To fetch them again, put a TMDB v3 API key in `web/.env.local` (git-ignored):

```
TMDB_API_KEY=your_key
```

and run `node scripts/fetch-posters.mjs` from `web/`. Each movie is matched by exact title and release year; movies with a pinned `tmdb_id` in `posters.json` (Frankenstein, Arrival and Perfect Strangers had more than one candidate) are fetched by that id instead.

Movie data and images from TMDB. This product uses TMDB but is not endorsed or certified by TMDB.

## Structure

```
web/
  index.html  vite.config.js  package.json
  public/posters/          TMDB posters
  scripts/fetch-posters.mjs
  src/
    main.jsx  App.jsx      entry point and routes
    api.js                 fetch helper that turns API errors into messages
    auth.jsx               session state, login, logout, route guard
    posters.js  posters.json  format.js  styles.css
    components/            header, footer, logo, poster, modal, error message
    pages/                 client pages and the buy tickets modal
    pages/admin/           dashboard, KPI cards, charts, schedule table, add screening modal
```

The stack is React, React Router, Recharts and hand-written CSS, in plain JavaScript.
