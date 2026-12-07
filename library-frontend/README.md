# Folio

An English-language React client for the existing Spring library service. This directory contains only frontend files. It can run alongside the original project from any directory.

## Local setup

Use Node.js 24 or 26 with npm. Start the existing Spring service on port 8080. From this directory run:

```sh
npm ci
npm run dev
```

Open the local address printed by Vite, usually http://localhost:5173. If dependencies are already installed, only the second command is needed. Vite forwards /api, /login and /logout to Spring. The app uses the session cookie and Spring CSRF token. It does not store passwords or session tokens in browser storage.

## Configuration

Copy .env.example to .env.local and restart Vite after changing values.

- BACKEND_URL defaults to http://127.0.0.1:8080.
- VITE_ADMIN_PHONES is a comma-separated list of existing administrator phone numbers, including their leading zeros. Without it, the client displays member controls. The current /api/auth/me response gives only the signed-in phone number. This option only controls visibility. Spring enforces actual access on each write. Vite variables are visible to the browser. Keep personal numbers out of public builds and source control.
- VITE_FINE_UNIT defaults to IRR. The fine endpoint returns a number without a currency code. Change the label if your database uses another unit. The frontend never converts the amount.

## Usage

Sign in or create an account. Search by title or author, choose a category, or show available copies only. Click a book to see details and administrative actions. Select Borrow for an available copy or Reserve to join a queue. My loans lists due dates, returns, payments and history. The client refreshes after actions, on window focus and once per minute while visible.

The API accepts reservations but does not list them. The client confirms each request and reports duplicate reservations from the server. Catalog content, including names, stays in its original language. The UI converts known Spring circulation messages to English.

## Checks

```sh
npm test
npm run lint
npm run build
npm run preview
```

The tests use mocked Axios responses and React server rendering. They do not change the database. To exercise the live app, use a test account and confirm login, search, borrowing, return, reservation, payment and admin CRUD in a separate test environment.

## Frontend-only Docker option

Run Docker Compose in this directory, separate from the database Compose file. The included nginx configuration forwards requests to Spring running on the host. On Linux the host server must be reachable from the Docker bridge. To change the target, set DOCKER_BACKEND_URL in the environment. Do not add a trailing slash.

```sh
docker compose --env-file .env.local up --build
```

If you have no .env.local file, omit the --env-file option. Visit http://localhost:5173. Rebuild after changing VITE_ options. No backend or database containers are created by this Compose file.
