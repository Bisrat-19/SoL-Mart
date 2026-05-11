# Sol Mart API

Express backend for Sol Mart Manager: **MySQL** + **Prisma** ORM + **JWT** + **role-based access**.

## Prerequisites

- Node.js 18+
- MySQL 8+ (e.g. Railway, PlanetScale, or local)

## 1. Install dependencies

```sh
cd api
npm install
```

## 2. Environment

Copy the example env and set your MySQL URL and JWT secret:

```sh
cp .env.example .env
```

Edit `.env`:

| Variable       | Description |
|----------------|-------------|
| `PORT`         | Server port (default 3001) |
| `DATABASE_URL` | Full MySQL URL, e.g. `mysql://USER:PASSWORD@HOST:PORT/DATABASE` |
| `JWT_SECRET`   | Secret for signing JWTs (long random string) |

## 3. Database (Prisma)

Create the `users` table:

```sh
npx prisma db push
```

Seed default users (password for all: `admin123`):

```sh
node scripts/seed-admin.js
```

| Username   | Role              |
|------------|-------------------|
| `admin`    | Admin             |
| `cashier1` | Cashier (sales)   |
| `stockmgr` | Inventory Manager |

## 4. Run

```sh
npm run dev   # development with --watch
npm start     # production
```

Server: `http://localhost:3001`. Health: `GET /api/health`.

---

## API (JWT + role-based)

**Auth header for protected routes:** `Authorization: Bearer <token>`.

**Roles:** `admin`, `cashier`, `inventory_manager`. Admin can access all role-protected routes.

### Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST   | `/api/auth/login` | No  | Body: `{ username, password }`. Returns `{ token, user }`. |
| GET    | `/api/auth/me`   | Yes | Returns `{ user }` for the current JWT. |
| PATCH  | `/api/auth/profile` | Yes | Body: `{ displayName?, email?, phone? }`. Returns `{ user }`. |

### Users (admin only)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET    | `/api/users` | Yes (admin) | Returns `{ users }`. |
| GET    | `/api/users/:id` | Yes (admin) | Returns `{ user }`. |
| POST   | `/api/users` | Yes (admin) | Body: `{ username, password, role, status? }`. Returns `{ user }`. |
| PATCH  | `/api/users/:id` | Yes (admin) | Body: `{ username?, role?, status?, displayName?, email?, phone?, password? }`. Returns `{ user }`. |
| DELETE | `/api/users/:id` | Yes (admin) | 204. Cannot delete your own account. |

---

## Where are the models?

There is no separate `models/` folder. **Data models are defined in `prisma/schema.prisma`** (Prisma ORM). After `prisma generate`, use `prisma.user`, etc. in controllers. See `prisma/MODELS.md`.

## Project layout (modular)

```
api/
├── prisma/
│   ├── schema.prisma   # data models (User, etc.)
│   └── MODELS.md
├── scripts/
│   └── seed-admin.js      # seed admin, cashier1, stockmgr
├── src/
│   ├── config/
│   │   └── index.js       # env (PORT, JWT_SECRET, etc.)
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   └── user.controller.js
│   ├── middleware/
│   │   ├── auth.js        # authenticate, requireRole()
│   │   ├── asyncHandler.js
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── index.js       # mount /api/auth, /api/users
│   │   ├── auth.routes.js
│   │   └── user.routes.js
│   ├── utils/
│   │   └── userResponse.js
│   ├── app.js             # express app (cors, routes, error handler)
│   ├── db.js              # Prisma client
│   └── index.js           # load config, start server
├── .env.example
└── package.json
```
