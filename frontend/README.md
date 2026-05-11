# Sol Mart Manager (Frontend)

Web app for sales and inventory management in supermarkets. Built with React, TypeScript, and Vite.

---

## Features

- **Dashboard** — Overview of products, today’s sales, revenue, low-stock alerts, and recent transactions
- **Sales (POS)** — Point of sale: search products, add to cart, complete cash sales
- **Products** — Product catalog: add, edit, delete; filter by name/category
- **Inventory** — Stock levels, min levels, low-stock filter, restock actions
- **Suppliers** — Supplier list with contact details; add, edit, delete
- **Reports** — Analytics: revenue by product, daily trend, inventory by category, stock status; tables for transactions and inventory
- **Users** — User management (admin only): usernames, roles (admin, cashier, inventory manager), status
- **Profile** — Current user: display name, email, phone; change password (mock)
- **Auth** — Login by username (mock); role-based access; session stored in `sessionStorage`

---

## Tech stack

| Area | Technology |
|------|------------|
| Build | [Vite](https://vitejs.dev/) |
| UI | [React](https://react.dev/) 18, [TypeScript](https://www.typescriptlang.org/) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) |
| Components | [shadcn/ui](https://ui.shadcn.com/) (Radix primitives, CVA, Tailwind) |
| Routing | [React Router](https://reactrouter.com/) v6 |
| Data / server state | [TanStack Query](https://tanstack.com/query/latest) (React Query) |
| Forms | React Hook Form, Zod (via `@hookform/resolvers`) |
| Charts | [Recharts](https://recharts.org/) |
| Icons | [Lucide React](https://lucide.dev/) |
| Toasts | [Sonner](https://sonner.emilkowal.ski/) |
| Tests | [Vitest](https://vitest.dev/), [Testing Library](https://testing-library.com/react) |
| Lint | ESLint (TypeScript, React hooks, React refresh) |

---

## Prerequisites

- **Node.js** 18+ (recommended via [nvm](https://github.com/nvm-sh/nvm))
- **npm** (or yarn/pnpm)

---

## Installation

```bash
git clone <repository-url>
cd sol-mart-manager
npm install
```

---

## Development

Start the dev server (hot reload):

```bash
npm run dev
```

- App: **http://localhost:8080**
- Port is set in `vite.config.ts` (`server.port: 8080`).

### Mock login

Auth is mock-only. Use any **active** username from `src/data/mockData.ts`; password is ignored.

| Username    | Role              |
|------------|-------------------|
| `admin`    | Admin             |
| `cashier1` | Cashier           |
| `cashier2` | Cashier           |
| `stockmgr` | Inventory Manager |

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server (default port 8080) |
| `npm run build` | Production build → `dist/` |
| `npm run build:dev` | Build in development mode |
| `npm run preview` | Serve production build locally |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest once |
| `npm run test:watch` | Run Vitest in watch mode |

---

## Project structure

```
sol-mart-manager/
├── public/              # Static assets (favicon, etc.)
├── src/
│   ├── components/      # React components
│   │   ├── ui/          # shadcn/ui primitives (button, dialog, table, …)
│   │   ├── AppHeader.tsx
│   │   ├── AppSidebar.tsx
│   │   ├── DashboardLayout.tsx
│   │   ├── PageSkeleton.tsx
│   │   ├── StatCard.tsx
│   │   └── TablePagination.tsx
│   ├── context/         # React context (e.g. AuthContext)
│   ├── data/            # Mock data (users, products, suppliers, transactions)
│   ├── hooks/           # Custom hooks (usePagination, useToast, useMobile)
│   ├── lib/             # Utilities (e.g. cn, Tailwind merge)
│   ├── pages/           # Route-level pages (Dashboard, Sales, Products, …)
│   ├── test/            # Test setup and example tests
│   ├── types/           # TypeScript types (User, Product, Supplier, …)
│   ├── App.tsx          # Root app, routing, auth wrappers
│   ├── main.tsx         # Entry point
│   └── index.css        # Global styles, Tailwind, CSS variables
├── index.html
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── vitest.config.ts
```

### Path alias

- `@/` → `src/` (e.g. `import { Button } from '@/components/ui/button'`).

---

## Build

Production build:

```bash
npm run build
```

Output is in `dist/`. Preview it with:

```bash
npm run preview
```

---

## Testing

```bash
npm run test        # Single run
npm run test:watch  # Watch mode
```

Tests live in `src/test/` and next to components/pages (e.g. `*.test.ts` / `*.test.tsx`). Vitest uses the same `tsconfig` and path alias (`@/`).

---

## Linting

```bash
npm run lint
```

ESLint is configured for TypeScript, React hooks, and React refresh. Fix where possible with your editor or add a `lint:fix` script if needed.

---

## Environment

- No `.env` is required for basic run/build.
- Vite env vars: use `import.meta.env` (e.g. `import.meta.env.MODE`, `import.meta.env.PROD`). Prefix with `VITE_` for client-exposed variables.

---

## Browser support

Targets modern browsers (ES2020+ via Vite’s default). For older targets, adjust `build.target` in `vite.config.ts` and Tailwind’s `browserslist` if needed.

---

## License

ISC
