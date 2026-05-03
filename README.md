# Debales AI — Multi-tenant AI Assistant (assignment)

Next.js App Router demo: **projects** (tenant) → **product instances** → **conversations/messages**, server-side authorization, **layered API** (Access → Services → Routes → Hooks → UI), **Zod** validation, **TanStack Query**, **MongoDB/Mongoose**, and an **admin dashboard whose sections/widgets are driven by a MongoDB document**.

## Architecture (1 page)

| Layer | Responsibility |
|--------|----------------|
| **Access** (`src/access/`) | Pure rules: project scope, admin-only dashboard, message read ownership. |
| **Services** (`src/services/`) | Business logic + DB + AI (`chat.ts`, `ai.ts`, `project.ts`, `product-instance.ts`). |
| **Routes** (`src/app/api/`) | Thin HTTP handlers, Zod parse, call services. |
| **Hooks** (`src/hooks/`) | TanStack Query wrappers; no DB in components. |
| **UI** (`src/app/`) | React + Tailwind; chat shell is conventional; **only the admin dashboard body is config-driven from MongoDB.** |

**Multi-tenant model:** `Project` (slug, e.g. `acme-corp`) → `ProductInstance` (per project, `integrations[]` e.g. `shopify`, `crm`) → `User` (`admin` \| `member`, tied to `projectId`) → `Conversation` / `Message` scoped by `projectId` + `productInstanceId`. **DashboardConfig** is one document per project (`layout[]` of sections + widgets).

## Quick start (MongoDB automated locally)

1. **Copy env**  
   Copy `.env.example` to `.env.local` and adjust if needed.

2. **Start MongoDB** (pick one)

   - **Docker (optional):** [Docker Desktop](https://www.docker.com/products/docker-desktop/) for Windows, then:

     ```bash
     npm run db:up
     ```

     This runs MongoDB 7 on port `27017`. If you see `docker: not found`, Docker is not installed or not on your `PATH`—use one of the options below instead of `db:up`.

   - **No Docker — MongoDB Atlas (simplest):** Create a free cluster on [Atlas](https://www.mongodb.com/cloud/atlas), add a database user, allow your IP (or `0.0.0.0/0` for dev), and copy the **connection string** into `MONGODB_URI` in `.env.local`. Skip `npm run db:up` entirely.

   - **No Docker — local install:** Install [MongoDB Community Server](https://www.mongodb.com/try/download/community) for Windows, start the `MongoDB` service, and set `MONGODB_URI=mongodb://127.0.0.1:27017/debales-ai` in `.env.local`. Skip `npm run db:up`.

3. **Install & run the app**

   ```bash
   npm install
   npm run dev
   ```

4. **Data seeding**

   - **Recommended:** set `AUTO_SEED=1` in `.env.local`. The first API call will create the demo project, admin user, product instance, sample dashboard config, and conversations-capable schema if the database is empty.
   - **CLI:** `npm run seed` (idempotent if the demo project already exists).
   - **Full reset:** `npm run seed:reset` or `curl -X POST http://localhost:3000/api/seed` (drops tenant collections and re-inserts demo data).

5. **Open the app**

   - Demo login (sets `mock_role` cookie): [http://localhost:3000/login](http://localhost:3000/login)  
   - Chat: [http://localhost:3000/acme-corp/chat](http://localhost:3000/acme-corp/chat) (or your `NEXT_PUBLIC_DEFAULT_PROJECT_SLUG`)  
   - Admin (admins only): [http://localhost:3000/acme-corp/admin](http://localhost:3000/acme-corp/admin)

## Environment variables

See `.env.example`. Important keys:

- `MONGODB_URI` — required.  
- `AUTO_SEED` — optional `1` to auto-seed an empty DB on first connection.  
- `NEXT_PUBLIC_DEFAULT_PROJECT_SLUG` — must match the seeded project slug (`acme-corp` by default).  
- `GEMINI_API_KEY` or `OPENROUTER_API_KEY` — optional; without them the app uses **mock** replies (still exercises integration keywords when enabled in MongoDB).  
- `GEMINI_MODEL` — optional override (default `gemini-2.0-flash`).

## Config-driven admin dashboard (proof)

**Collection:** `dashboardconfigs` (Mongoose model `DashboardConfig`).  
**Field:** `layout` — array of `{ section: string, widgets: [{ id, type, title, config? }] }`.

Supported widget `type` values in code: `stat_card`, `activity_list` (unknown types render a placeholder).

**Verify without code changes:**

1. Open MongoDB Compass (or `mongosh`) on `MONGODB_URI`, database `debales-ai`, collection `dashboardconfigs`.  
2. Edit `layout`: change a `section` title, add a widget, or change `stat_card` `config.value`.  
3. Refresh `/acme-corp/admin` — the UI should reflect the change immediately.

**Video (submission):** record editing this document and refreshing the admin page (Loom 5–10 min as per brief).

## Integration toggles (Shopify / CRM simulation)

Stored on **`productinstances`** in the `integrations` array (`shopify`, `crm`). The **service layer** (`generateAIResponse`) only simulates each integration if its id is present. You can:

- Edit the document in MongoDB, or  
- Call the API as an **admin**: `PATCH /api/product-instance/integrations` with body `{ "integrations": ["shopify"] }` (subset of `shopify` / `crm`).

Chat copy: ask about **orders / Shopify** or **customer / CRM** to see mock “integration” metadata when enabled.

## Authentication (demo)

Not full auth: `POST /api/demo-session` with body `{ "role": "admin" | "member" }` sets the `mock_role` cookie. **Authorization is enforced on the server** (e.g. admin config route, integration PATCH, conversation/message scoping). **Members** cannot use the admin dashboard API; the chat shell hides the admin link for members.

## Troubleshooting Atlas: `querySrv ECONNREFUSED`

That error happens while resolving `mongodb+srv://…` (DNS **SRV** lookup), before MongoDB is contacted. Try in order:

1. **Resume the cluster** — Free Atlas clusters **pause** after idle time. In Atlas: **Database** → your cluster → if it says **Resume**, click it and wait until active.
2. **Network Access** — **Network Access** → allow your IP or **`0.0.0.0/0`** (dev only) so Atlas accepts connections.
3. **Flush DNS (Windows)** — `ipconfig /flushdns`, then restart `npm run dev`.
4. **Try Google DNS** on your Wi‑Fi adapter: **8.8.8.8** and **8.8.4.4** (some ISPs block or mishandle SRV queries).
5. **Different network** — Try phone hotspot; corporate/school firewalls often block MongoDB or odd DNS.
6. **Confirm the URI** — In Atlas: **Connect** → **Drivers** → copy the URI again; hostname must match your cluster (e.g. `cluster0.xxxxx.mongodb.net`).
7. **If SRV never works** — In Atlas **Connect**, look for an option to use a **standard (non-SRV)** connection string with explicit hostnames and ports, or connect with **Compass** using the same URI; if Compass fails too, the issue is cluster/network, not the app.

This project already passes `family: 4` to Mongoose to reduce common Windows resolver issues.

## Tests

```bash
npm test
```

Runs Vitest on pure access rules in `src/access/index.test.ts`.

## Assumptions & mocks

- **AI:** Real Gemini/OpenRouter when keys are set; deterministic **mock** assistant when not; rate-limit **429** falls back to mock with a clear prefix.  
- **Integrations:** Mock responses only; no external Shopify/CRM APIs.  
- **Auth:** Cookie stub; fixed demo user/project ObjectIds in `src/lib/demo-ids.ts` for reproducible seeds.

## Docker (app)

For reviewers who prefer containers: `docker-compose.yml` provides **MongoDB only**. Run the Next app with `npm run dev` on the host, or deploy to Vercel with Atlas `MONGODB_URI` and set `AUTO_SEED=0` in production unless you intentionally want first-hit seeding.
