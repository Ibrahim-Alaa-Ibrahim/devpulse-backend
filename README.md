# DevPulse Backend

NestJS API for **DevPulse**, an API webhook inspector and uptime monitor.

- **Webhook inspector:** create a unique URL, send any HTTP request to it, and every request (method, headers, body, query, IP) is stored and can be listed.
- **Uptime monitor:** add a website URL and the server checks it periodically, recording whether it is up, the status code, and the response time.

The dashboard lives in the companion repo: [devpulse-frontend](https://github.com/Ibrahim-Alaa-Ibrahim/devpulse-frontend).

## Tech stack

- NestJS (TypeScript)
- PostgreSQL
- Prisma 7 (with the `@prisma/adapter-pg` driver adapter)
- Node.js 22

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Start PostgreSQL

Using Docker (choose your own password):

```bash
docker run --name devpulse-db -e POSTGRES_USER=devpulse -e POSTGRES_PASSWORD=change_me -e POSTGRES_DB=devpulse -p 5432:5432 -d postgres:16
```

### 3. Configure the environment

Copy the example file and put your real connection string in `.env`:

```bash
cp .env.example .env
```

```env
DATABASE_URL="postgresql://devpulse:change_me@localhost:5432/devpulse?schema=public"
```

On Windows PowerShell use `Copy-Item .env.example .env`. The `.env` file is git-ignored and must never be committed.

### 4. Create the tables and generate the Prisma client

```bash
npx prisma migrate deploy
npx prisma generate
```

The generated client (`src/generated/`) is not committed, so run `prisma generate` after every fresh clone.

### 5. Run the server

```bash
npm run start:dev
```

The API listens on `http://localhost:4000`.

## API

### Webhook endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/endpoints` | Create an endpoint. Body: `{ "name": "..." }` |
| GET | `/endpoints` | List endpoints |
| GET | `/endpoints/:id` | Get one endpoint |
| GET | `/endpoints/:id/logs?limit=50` | Received requests, newest first (max 200) |
| ANY | `/hooks/:slug` | Receive a webhook (any HTTP method). Unknown slug returns 404 |

### Uptime monitors

| Method | Path | Description |
|---|---|---|
| POST | `/monitors` | Create a monitor. Body: `{ "name": "...", "url": "https://...", "intervalSeconds": 60 }` |
| GET | `/monitors` | List monitors with their latest 20 checks |
| GET | `/monitors/:id` | Get one monitor |
| GET | `/monitors/:id/checks?limit=50` | Check history, newest first (max 200) |

The minimum check interval is 10 seconds. Only `http` and `https` URLs are accepted.

### Try it

```bash
curl -X POST http://localhost:4000/endpoints -H "Content-Type: application/json" -d '{"name":"demo"}'
curl -X POST http://localhost:4000/hooks/<slug> -H "Content-Type: application/json" -d '{"event":"test"}'
curl http://localhost:4000/endpoints/<id>/logs
```

## How the monitor works

A timer runs every 5 seconds, finds active monitors whose last check is older than their interval, requests each URL (10 second timeout), and stores the result in the `MonitorCheck` table. A 2xx response counts as up. Anything else, or no response, counts as down.

## Known limitations

This is a learning project, not production software.

- No authentication: anyone who can reach the API can create endpoints and monitors.
- The server requests any URL a user submits (SSRF risk). Do not expose it publicly without restricting targets.
- No data retention: logs and checks grow forever.
- No request size limits beyond the framework defaults.
- No delete or edit operations for endpoints and monitors.
- No automated tests for the features yet.

## Project structure

