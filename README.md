# SoL Mart

SoL Mart (SMIS) is a **supermarket inventory and sales** web app: staff log in by role (admin, cashier, inventory manager), manage products and stock, run checkout, view sales, suppliers, and reports.

## What’s in this repo

| Folder | Stack | Role |
|--------|--------|------|
| `frontend/` | React, Vite, TypeScript, Tailwind, shadcn/ui | Browser UI |
| `backend/` | Node.js, Express, Prisma, JWT | REST API |
| `docker-compose.yml` | Docker | Runs API + static UI only (no database container) |

**Database:** MySQL is **not** dockerized here. Use any hosted MySQL (e.g. Railway) or a server you already run. The API connects with `DATABASE_URL`.

---

## Prerequisites

- **Node.js 20+** (local development)
- **MySQL 8+** reachable from your machine or from Docker (see below)
- **Docker Desktop** (or Docker Engine + Compose v2) — only if you use the Docker workflow

---

## Setup without Docker

### 1. Backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and set at least:

| Variable | Description |
|----------|-------------|
| `PORT` | API port (default `3001`) |
| `DATABASE_URL` | `mysql://USER:PASSWORD@HOST:PORT/DATABASE` |
| `JWT_SECRET` | Long random string for JWT signing |

Install, sync schema, start:

```bash
npm install
npx prisma db push
npm run dev
```

API: `http://localhost:3001` — health check: `http://localhost:3001/api/health`

### 2. Frontend

```bash
cd frontend
npm install
```

Optional: create `frontend/.env` if the API is **not** on `http://localhost:3001`:

```env
VITE_API_URL=http://localhost:3001
```

If you omit `VITE_API_URL`, dev mode still defaults to `http://localhost:3001`.

Start the UI:

```bash
npm run dev
```

App: `http://localhost:8080` (Vite default port in this project).

### 3. First use

Create sample data and the first admin user (set `SEED_ADMIN_USERNAME` and `SEED_ADMIN_PASSWORD` in `backend/.env` first):

```bash
cd backend
npx prisma db seed
```

Then open the app and log in with that admin account. Change the password from the Profile page, and create other staff accounts from the Users page.

---

## Setup with Docker

Docker builds a **production** API image and a **production** frontend served by **nginx**. Nginx proxies `/api/*` to the API container, so the browser talks to one origin (`http://localhost:8080`).

**You still need MySQL somewhere** (cloud or host). Put `DATABASE_URL` (and `JWT_SECRET`, etc.) in `backend/.env` — Compose loads that file into the API container.

From the **repository root** (where `docker-compose.yml` lives):

```bash
# Ensure backend/.env exists with DATABASE_URL and JWT_SECRET
docker compose up -d --build
```

| Service | URL | Notes |
|---------|-----|--------|
| Web UI | http://localhost:8080 | SPA + `/api` proxy to API |
| API (direct) | http://localhost:3001 | Optional; same API |

**Stop and remove containers:**

```bash
docker compose down
```

**Rebuild after code changes:**

```bash
docker compose up -d --build
```

**MySQL on your laptop (not in Docker):** use `host.docker.internal` in `DATABASE_URL` (Compose adds `extra_hosts` for Linux). Example:

`mysql://user:pass@host.docker.internal:3306/sol_mart`

---

## Useful commands (summary)

| Goal | Command |
|------|---------|
| Local API dev | `cd backend && npm run dev` |
| Local UI dev | `cd frontend && npm run dev` |
| Prisma schema → DB | `cd backend && npx prisma db push` |
| Docker up | `docker compose up -d` (from repo root) |
| Docker down | `docker compose down` |

---

## Project structure (short)

- `backend/src/` — Express app, controllers, routes, Prisma
- `backend/prisma/schema.prisma` — data model
- `frontend/src/` — React app, pages, API client in `src/lib/api.ts`
- `frontend/Dockerfile` — Vite build + nginx
- `backend/Dockerfile` — Node production image with Prisma client

---

## License

See package files in `frontend/` and `backend/` for dependency licenses. Application license as specified by the project owner.
