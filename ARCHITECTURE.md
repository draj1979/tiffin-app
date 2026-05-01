# TiffinFinder — Architecture

A web app that connects consumers to nearby home-style tiffin (lunchbox) providers. Users browse providers, filter by area and cuisine, view weekly menus, and contact providers directly via phone or WhatsApp.

## High-level diagram

```mermaid
flowchart LR
    Browser([Browser])
    Edge[Vercel Edge Network<br/>CDN · TLS · routing]
    Func[Vercel Functions<br/>Node.js · serverless<br/>Next.js 16 App Router]
    Prisma[Prisma Client<br/>+ adapter-neon]
    Neon[(Neon Postgres<br/>us-east-1)]

    Browser -- HTTPS --> Edge
    Edge --> Func
    Func --> Prisma
    Prisma -- WebSocket / SQL --> Neon
    Neon -. results .-> Prisma
    Prisma -. data .-> Func
    Func -- HTML --> Edge
    Edge -- HTML --> Browser
```

## Components

### Frontend (rendered on the server, sent as HTML)

- **Next.js 16 App Router** with TypeScript and Tailwind v4
- Pages are **React Server Components** — no client-side JavaScript needed for the discovery flow
- Filters submitted as plain `GET` form (works without JS enabled)

### Backend (server-side rendering inside Vercel Functions)

- Each request to `/` or `/providers/[id]` runs in a Node.js serverless function on Vercel
- Server Components query the DB directly via Prisma — **no separate API layer**
- A singleton Prisma client is cached on `globalThis` to survive warm invocations

### Database — Neon Postgres

Two tables managed by Prisma migrations (`prisma/migrations/`):

```mermaid
erDiagram
    Provider ||--o{ MenuItem : has
    Provider {
        string id PK
        string name
        string cuisine
        string description
        string area
        string city
        string address
        string phone
        string whatsapp "nullable"
        int pricePerMeal
        boolean vegOnly
        float rating
        string imageUrl "nullable"
        datetime createdAt
    }
    MenuItem {
        string id PK
        string name
        string description
        string dayOfWeek
        string mealType
        string providerId FK
    }
```

### Driver path (what makes Postgres work in serverless)

```
App
 └─ Prisma Client
     └─ @prisma/adapter-neon  (PrismaNeon)
         └─ @neondatabase/serverless
             └─ Neon's Postgres-over-WebSocket endpoint
```

WebSocket avoids the TCP cold-start issues that plague serverless + traditional Postgres connection pooling.

## Request flow — loading `/providers/abc123`

```mermaid
sequenceDiagram
    participant B as Browser
    participant E as Vercel Edge
    participant F as Vercel Function
    participant P as Prisma + adapter-neon
    participant D as Neon Postgres

    B->>E: GET /providers/abc123
    E->>F: route to dynamic function (us-east-1)
    F->>P: prisma.provider.findUnique({ where, include: menuItems })
    P->>D: SELECT ... over WebSocket
    D-->>P: rows
    P-->>F: typed Provider object
    F-->>E: streamed HTML
    E-->>B: HTML response
```

No client-side hydration needed beyond Next.js defaults — the page is interactive immediately.

## Deployment flow

```mermaid
flowchart LR
    Edit[Edit code locally]
    Push[git push origin master]
    GH[GitHub<br/>draj1979/tiffin-app]
    Hook[Vercel webhook]
    Build[Vercel build<br/>next build · Turbopack]
    Deploy[Upload artifacts<br/>assign alias]
    Live[tiffin-app-tau.vercel.app]

    Edit --> Push --> GH --> Hook --> Build --> Deploy --> Live
```

Schema changes need an extra step before `git push`:

```bash
npx prisma migrate dev --name <change>
```

This updates Neon and writes a migration file to `prisma/migrations/`, which is committed so the schema history stays reproducible.

## Key tradeoffs

| Choice | Why | Cost |
|---|---|---|
| Server Components over API routes | Simpler — no REST layer, no client fetching, fewer files | Can't be consumed by other clients (mobile, etc.) without adding APIs later |
| Prisma over raw SQL | Type safety, migrations, productivity | Larger bundle (~3 MB generated client) |
| Neon over Vercel KV/Postgres | Free 0.5 GB tier, standard Postgres, easy to migrate off | Not co-located with Vercel functions in every region |
| WebSocket adapter over HTTP adapter | Supports transactions (needed for nested writes) | Slightly higher cold-start than HTTP-only adapter |
| Single env (no dev/staging Neon branch) | Simpler for v1 | Schema changes in dev directly affect prod data |

## Local development

```bash
npm run dev          # Next.js dev server on :3000, hits the same Neon DB
npx tsx prisma/seed.ts   # Reseed the DB with sample providers
```

The local `.env` holds the Neon `DATABASE_URL`. It is gitignored. Vercel has its own copy of the same variable as a project secret.
