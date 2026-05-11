# FACTU — Sistema de Facturación

A complete billing web application for a travel agency. Manages invoices, clients, and products with a professional dark-blue design system.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/factu run dev` — run the frontend (port 20417)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — session secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + TailwindCSS + shadcn/ui + Lucide icons + Wouter router
- API: Express 5 + express-session
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth)
- `lib/db/src/schema/` — Drizzle DB schema (users, clientes, productos, facturas)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/factu/src/` — React frontend (pages, components, auth context)

## Architecture decisions

- Contract-first OpenAPI spec drives both Zod validation schemas (server) and React Query hooks (client)
- Session-based auth via express-session (no JWT) — simple and works for single-server deploy
- Facturas store denormalized cliente name/identification to preserve invoice history even if client is edited
- Products prices stored as `numeric` in DB, converted to `number` in API responses
- Invoice number auto-generated as `001-002-XXXXXXXXX` (sequential)

## Product

- **Login**: Split-screen login (admin/admin123)
- **Dashboard**: Stats overview (total invoices, clients, products, revenue)
- **Nueva Factura**: Create invoices or credit notes; client search, product autocomplete, multi-payment methods, F12 shortcut to approve
- **Ver Facturas**: Invoice history with date/status/text filters and pagination
- **Clientes**: Customer directory with full CRUD
- **Productos**: Product inventory with category badges (14 default products)
- **Carga Masiva**: Drag & drop CSV/XLSX import UI

## User preferences

- Exact design system colors must be preserved: primary #0b4182, hover #083265
- .btn-confirm-delete must never use red (uses #0b4182)
- .btn-cancel must never use gray (uses #eef2ff tint)
- "Nueva Factura" sidebar link always shows blue pill highlight on every page

## Gotchas

- After editing DB schema, run `pnpm run typecheck:libs` before typechecking api-server
- The `factu` frontend workflow must be restarted after design changes
- Session cookie requires `credentials: true` on CORS and fetch calls

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
