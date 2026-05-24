# TECH ACADEMY Backend

A professional REST API backend for the TECH ACADEMY futuristic education platform. Serves hierarchical content: Batches → Subjects → Chapters → Lectures.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — build and run the API server (port 8080, proxied via /api)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- Validation: Zod (`zod/v4`)
- Build: esbuild (ESM bundle) — data files are copied to `dist/data/` on each build
- Logging: pino / pino-http

## Where things live

| Path | Purpose |
|------|---------|
| `artifacts/api-server/src/routes/` | Express routers: batches, subjects, chapters, lectures, admin |
| `artifacts/api-server/src/controllers/` | Business logic for each resource |
| `artifacts/api-server/src/data/*.json` | JSON flat-file database (copied to `dist/data/` at build time) |
| `artifacts/api-server/src/middlewares/` | Error handler + 404 not-found handler |
| `lib/api-spec/openapi.yaml` | OpenAPI source of truth |
| `lib/api-zod/` | Generated Zod schemas |
| `lib/api-client-react/` | Generated React Query hooks |

## API Reference

All endpoints are prefixed with `/api`.

### Root
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api` | Platform info + endpoint map |
| GET | `/api/healthz` | Health check |

### Batches
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/batches` | All batches (Class 9–12, JEE, NEET) |
| GET | `/api/batches/:batchId` | Single batch by ID |

### Subjects
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/subjects/:batchId` | Subjects for a batch |
| GET | `/api/subjects/detail/:subjectId` | Single subject by ID |

### Chapters
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/chapters/:subjectId` | Chapters for a subject (ordered) |
| GET | `/api/chapters/detail/:chapterId` | Single chapter by ID |

### Lectures (Full CRUD)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/lectures/:chapterId` | Lectures for a chapter (ordered) |
| GET | `/api/lectures/detail/:lectureId` | Single lecture by ID |
| POST | `/api/lectures` | Create new lecture |
| PUT | `/api/lectures/:lectureId` | Update lecture fields |
| DELETE | `/api/lectures/:lectureId` | Delete a lecture |

**POST body fields:** `chapterId` (req), `title` (req), `teacher` (req), `duration` (req), `videoUrl` (req), `thumbnail`, `notesUrl`, `isPreview`

### Admin
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/admin/stats` | Platform-wide counts |

## Lecture Object Format

```json
{
  "id": "lec-001",
  "chapterId": "ch-phy-jee-1",
  "order": 1,
  "title": "Motion in Straight Line",
  "teacher": "PW Faculty",
  "duration": "2hr 15min",
  "thumbnail": "https://...",
  "videoUrl": "https://...",
  "notesUrl": "https://.../notes.pdf",
  "isPreview": true,
  "views": 45200
}
```

## Batch IDs (for API calls)

| Batch | ID |
|-------|-----|
| Class 9 | `class-9` |
| Class 10 | `class-10` |
| Class 11 | `class-11` |
| Class 12 | `class-12` |
| JEE | `jee` |
| NEET | `neet` |

## How to Connect from Frontend

```javascript
const BASE = "https://your-app.onrender.com/api";

// Fetch all batches
const res = await fetch(`${BASE}/batches`);
const { data } = await res.json();

// Fetch subjects for a batch
const res2 = await fetch(`${BASE}/subjects/jee`);

// Fetch chapters for a subject
const res3 = await fetch(`${BASE}/chapters/physics-jee`);

// Fetch lectures for a chapter
const res4 = await fetch(`${BASE}/lectures/ch-phy-jee-1`);

// Add a new lecture
await fetch(`${BASE}/lectures`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    chapterId: "ch-phy-jee-1",
    title: "New Lecture Title",
    teacher: "PW Faculty",
    duration: "1hr 30min",
    videoUrl: "https://..."
  })
});
```

## Deploy on Render

1. Push this project to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Set:
   - **Root Directory:** `artifacts/api-server`
   - **Build Command:** `npm install && node build.mjs`
   - **Start Command:** `node dist/index.mjs`
   - **Environment:** Node
5. No environment variables required for the JSON-based data store
6. Click **Deploy** — Render auto-assigns the PORT

## Architecture decisions

- **JSON flat-file store:** No external database needed for the first version. All data lives in `src/data/*.json` and is bundled into `dist/data/` on every build. Write operations (POST/PUT/DELETE) update the in-memory files on disk.
- **TypeScript throughout:** Controllers and routes are fully typed — no `any` escape hatches.
- **Hierarchical ID scheme:** IDs encode the hierarchy (`physics-jee`, `ch-phy-jee-1`, `lec-014`) making queries predictable and debuggable without a query planner.
- **Error handler middleware:** All async errors bubble up to a single Express error handler — no per-route try/catch boilerplate.
- **CORS open by default:** `origin: "*"` for easy frontend integration during development. Tighten to your frontend domain before production.

## Product

TECH ACADEMY serves hierarchical education content across 6 batches (Class 9, 10, 11, 12, JEE, NEET), 26 subjects, 84 chapters, and 28 lectures (with room to add more via the admin POST API). The platform is designed to work seamlessly with any frontend that can make HTTP fetch calls.

## Gotchas

- Data files must exist at `src/data/*.json` — the build step copies them to `dist/data/`. Do NOT put data directly in `dist/` (it gets wiped on each build).
- Write operations (POST/PUT/DELETE lectures) update the `dist/data/lectures.json` file on disk. A redeploy will reset data to whatever is in `src/data/lectures.json` — use a real database for production persistence.
- Always run `pnpm --filter @workspace/api-server run dev` from the workspace root, not from inside the artifact directory.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
