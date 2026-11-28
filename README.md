# QUERY — The Lost Database

> **"Every answer starts with a query."**

**QUERY** is a story-driven SQL investigation game built for school students. Recruited into **DATA BUREAU** in the year 2042, students investigate the mysterious 02:43 AM disappearance of 14,820 records from Neoterra's Central Archive by writing and executing real SQL queries inside isolated in-browser SQLite databases.

---

## Architecture

```
GitHub Repository
       │
       ▼
GitHub Pages (Static React + Vite + Monaco + sql.js)
       │  HTTPS + HttpOnly Session Cookies
       ▼
Cloudflare Workers API (TypeScript + Hono)
       │
       ▼
Cloudflare D1 (Normalized SQLite Database)
```

- **Frontend (`apps/frontend`)**: React, TypeScript, Vite, Tailwind CSS, Lucide Icons, Monaco Editor, `sql.js` (WebAssembly SQLite).
- **Backend (`apps/backend`)**: Cloudflare Workers + Cloudflare D1. Handles authentication, shared-device sessions, server-side QXP calculation, achievements, leaderboards, and teacher administration.
- **Shared Packages (`packages/*`)**:
  - `@query/shared-types`: Shared TypeScript interfaces, QXP & Rank curve calculations.
  - `@query/story-content`: Full 8-chapter narrative, 6 characters, 24 story missions, 3 daily challenges, 12 achievements, and 3 story endings.
  - `@query/challenge-data`: Real SQLite schemas, seed datasets, canonical solutions, and DML verification queries for every mission.

> **Security Note:** Student SQL queries execute exclusively in isolated browser-side `sql.js` SQLite instances—never against Cloudflare D1.

---

## Quick Start (Local Development)

### 1. Install Dependencies
```bash
npm install
```

### 2. Copy `sql-wasm.wasm` into Frontend Public Assets
```bash
# PowerShell
Copy-Item node_modules\sql.js\dist\sql-wasm.wasm apps\frontend\public\sql-wasm.wasm
```

### 3. Apply D1 Migrations & Seed Data Locally
```bash
npm run db:migrate:local
```

This creates all 16 normalized tables and seeds the 8 chapters, 24 missions, 12 achievements, and ready-to-test demo accounts:

| Role | Username | Password |
| :--- | :--- | :--- |
| Student 1 | `alex.mercer` | `Query2042!` |
| Student 2 | `maya.lin` | `Query2042!` |
| Teacher | `teacher` | `BureauAdmin2042!` |

Demo School Access Code for self-registration: **`NEOTERRA-2042`**

### 4. Start Backend & Frontend Dev Servers
```bash
# Terminal 1 — Cloudflare Worker + Local D1 (http://127.0.0.1:8787)
npm run dev:backend

# Terminal 2 — Vite React Frontend (http://localhost:5173)
npm run dev:frontend
```

---

## Deployment

### Backend (Cloudflare Workers + D1)
1. Create a production D1 database:
   ```bash
   npx wrangler d1 create query-db
   ```
2. Update `database_id` in `apps/backend/wrangler.toml` with the ID returned by Wrangler.
3. Set `ENVIRONMENT = "production"` and `ALLOWED_ORIGINS = "https://<your-user>.github.io"` (or your custom domain) in `apps/backend/wrangler.toml`.
4. Run remote migrations:
   ```bash
   npm run db:migrate:remote
   ```
5. Deploy the Worker:
   ```bash
   npm run deploy:backend
   ```

### Frontend (GitHub Pages via GitHub Actions)
1. In your GitHub repository settings, enable **Pages -> Source: GitHub Actions**.
2. Add Repository Variables under **Settings -> Secrets and variables -> Actions -> Variables**:
   - `VITE_API_URL`: Your deployed Cloudflare Worker URL (e.g. `https://query-api.<subdomain>.workers.dev`).
   - `VITE_BASE_PATH` *(optional)*: Set to `/` if using a custom domain; otherwise automatically uses `/<repo-name>/`.
3. Push to `main`. The workflow `.github/workflows/deploy-frontend.yml` builds and publishes the static frontend automatically.

---

## Shared School Computer Security

QUERY is engineered specifically for shared school lab computers:
- **Zero LocalStorage credentials or tokens** — authentication relies strictly on `HttpOnly`, `Secure`, `SameSite` session cookies.
- **Short-lived sessions** — 2-hour absolute TTL and 30-minute idle timeout enforced server-side in D1.
- **Explicit Logout & Switch Account** — revokes the D1 session, clears in-memory React state, and destroys in-browser `sql.js` instances.
- **CSRF & CORS Protection** — strict origin allowlist and `X-Requested-With` header validation on all state-mutating endpoints.
- **Server-Side Progression** — QXP, levels, streaks, chapter unlocks, and achievements are calculated exclusively on the backend with duplicate-reward prevention.
