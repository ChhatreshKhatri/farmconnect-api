# FarmConnect API (Cloudflare Workers + D1)

Backend REST API for FarmConnect, migrated from ASP.NET Core 8.0 + Azure SQL to **Cloudflare Workers (TypeScript + Hono)** + **Cloudflare D1 (SQLite)** to run within Cloudflare's Free Tier.

- **Live API:** `https://fc-api.chhatreshkhatri.com`
- **Swagger UI:** `https://fc-api.chhatreshkhatri.com/swagger`
- **OpenAPI Spec:** `https://fc-api.chhatreshkhatri.com/openapi.json`
- **Health Check:** `GET https://fc-api.chhatreshkhatri.com/health`
- **Database:** Cloudflare D1 (`farmconnect-db`, region: `APAC`)
- **Frontend Repo:** [FarmConnect-Next.jsApp](https://github.com/ChhatreshKhatri/FarmConnect-Next.jsApp)

> The previous ASP.NET Core 8.0 / Azure SQL implementation is preserved in git history if you ever need to reference it.

## Tech Stack

- **Runtime:** Cloudflare Workers (Free Tier)
- **Framework:** Hono + TypeScript
- **Database:** Cloudflare D1 (SQLite) — schema in [migrations/0001_init.sql](migrations/0001_init.sql)
- **Auth:** Web Crypto PBKDF2-SHA256 password hashing + HS256 JWT (30-minute expiry) with `Owner` and `Supplier` roles
- **Observability:** Workers Logs & Traces enabled in [cloudflare.config.ts](cloudflare.config.ts)

## Project Structure

```text
├── cloudflare.config.ts     # Cloudflare CLI (cf) configuration & D1 binding
├── migrations/
│   └── 0001_init.sql        # D1 (SQLite) schema & indexes
├── src/
│   ├── index.ts             # Hono app entrypoint & route mounting
│   ├── types/
│   │   └── index.ts         # Worker Env & shared TypeScript types
│   ├── lib/
│   │   ├── auth.ts          # PBKDF2 password hashing & HS256 JWT helpers
│   │   ├── mappers.ts       # PascalCase DB row → API response mappers
│   │   ├── openapi.ts       # OpenAPI 3.0.3 spec definition
│   │   └── sql.ts           # Shared SELECT / JOIN query fragments
│   ├── middleware/
│   │   └── auth.ts          # Auth & role-based access middleware
│   └── routes/
│       ├── auth.ts          # /api/register, /api/login
│       ├── docs.ts          # /swagger, /openapi.json
│       ├── feeds.ts         # /api/feed/*
│       ├── medicines.ts     # /api/medicine/*
│       ├── livestock.ts     # /api/livestock/*
│       ├── requests.ts      # /api/request/*
│       └── feedback.ts      # /api/feedback/*
├── package.json
└── tsconfig.json
```

## Local Development & Verification

```bash
npm install
npm run typecheck
npm run build
```

Using Cloudflare's `cf` CLI:

```bash
npm install --global cf
cf auth login
cf dev       # Run locally with local D1
cf deploy    # Deploy to Cloudflare Workers
```

### Secrets

`JWT_SECRET` is stored as a Cloudflare Worker secret (never committed to source control). To rotate it:

```bash
npx wrangler secret put JWT_SECRET --name farmconnect-api
```

## Frontend Configuration

In `FarmConnect-Next.jsApp`, set:

```env
NEXT_PUBLIC_API_URL=https://fc-api.chhatreshkhatri.com
```

## API Endpoints

All entity responses preserve the original PascalCase JSON property names (`FeedId`, `MedicineId`, `LivestockId`, `RequestId`, `FeedbackId`, `UserId`, etc.) and never expose password hashes or salts.

### Health & Authentication
- `GET /` or `GET /health` — Service health check
- `POST /register` — Register a user (`Owner` or `Supplier`)
- `POST /login` — Login and receive HS256 JWT (`token`)

### Livestock (`Owner`)
- `GET /livestock`
- `GET /livestock/:livestockId`
- `GET /livestock/user/:userId`
- `POST /livestock`
- `PUT /livestock/:livestockId`
- `DELETE /livestock/:livestockId`

### Feed (`Owner`/`Supplier` read, `Supplier` write)
- `GET /feed`
- `GET /feed/:feedId`
- `GET /feed/user/:userId`
- `POST /feed`
- `PUT /feed/:feedId`
- `DELETE /feed/:feedId`

### Medicine (`Owner`/`Supplier` read, `Supplier` write)
- `GET /medicine`
- `GET /medicine/:medicineId`
- `GET /medicine/user/:userId` (`Supplier`)
- `POST /medicine`
- `PUT /medicine/:medicineId`
- `DELETE /medicine/:medicineId`

### Requests
- `GET /request` (authenticated)
- `GET /request/:requestId` (`Owner`/`Supplier`)
- `GET /request/user/:userId` (`Owner`/`Supplier`)
- `GET /request/user/:userId/medicines-or-feeds` (`Owner`/`Supplier`)
- `POST /request` (`Owner`)
- `PUT /request/:requestId` (`Supplier` — updates `Status`)
- `DELETE /request/:requestId` (`Owner`)

### Feedback
- `GET /feedback` (`Owner`/`Supplier`)
- `GET /feedback/user/:userId` (`Owner`/`Supplier`)
- `POST /feedback` (`Owner`)
- `DELETE /feedback/:feedbackId` (`Owner`)
