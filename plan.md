# SoundSpace Sheet Library — Plan

## Overview

A community-driven map library for Roblox SoundSpace. Users browse, copy, rate, and submit `.txt` map sheets. Built with **Next.js (JSX)**, **Supabase** (Postgres + Auth), **Styled Components**, and **Discord OAuth**.

---

## Core Features

### 1. Map Cards

Each map is displayed as a card showing:

- **Title** — song/map name
- **Artist** — song artist
- **Difficulty** — submitter-suggested + community-voted average
- **Creator** — who charted the map
- **Copy count** — how many times the map has been copied

#### Card Actions

| Button | Behavior |
|---|---|
| **Copy Link** | Copies the GitHub raw `.txt` URL to clipboard |
| **Copy Raw** | Fetches the cached `.txt` content and copies it to clipboard |
| **Rate** | Opens a modal with star rating (1–5) and difficulty vote |

### 2. Copy System

- **Copy Link** — copies the GitHub raw URL string directly to clipboard.
- **Copy Raw** — copies the actual `.txt` map data to clipboard.
  - Map data is **cached in Supabase** at submission time.
  - A **refresh button** on each card re-fetches from the GitHub raw URL and updates the cache.
  - Fallback: if cache is empty/stale, fetch live from GitHub on click.
- Both actions increment the card's **copy count**.

### 3. Rating System

Two independent ratings per map, both requiring Discord login:

| Rating | Type | Range |
|---|---|---|
| **Star rating** | Quality / enjoyment | 1–5 stars |
| **Difficulty rating** | Perceived difficulty | 1–10 scale |

- Submitter sets an **initial suggested difficulty** on upload.
- Community votes adjust the **displayed average difficulty**.
- One vote per user per map (editable).
- Card displays: average star rating, average difficulty, vote count.

### 4. Map Submission

Authenticated users can submit new maps via a form:

| Field | Required | Notes |
|---|---|---|
| Title | Yes | |
| Artist | Yes | |
| Creator | Yes | Defaults to submitting user's Discord name |
| Suggested Difficulty | Yes | 1–10 slider |
| GitHub Raw URL | Yes* | Must be a valid `raw.githubusercontent.com` `.txt` link |
| File Upload | Yes* | `.txt` file, alternative to URL |

*At least one of GitHub Raw URL or File Upload is required.

- On submit, the server **validates** the URL (fetches and checks it's a valid `.txt`).
- If file is uploaded, it is stored in Supabase Storage; no GitHub URL is generated.
- Map data content is **cached in the database** at submission time.
- Submission enters a **pending review queue** (not publicly visible).

### 5. Admin Review

- Admin dashboard at `/admin` (protected route, role-based).
- Admins can **approve**, **reject**, or **edit** pending submissions.
- Approved maps become publicly visible.
- Rejected maps notify the submitter (if possible via the site, not Discord DM).

---

## Settings

### User Settings (`/settings`)

| Setting | Default | Description |
|---|---|---|
| Theme | System | Light / Dark / System |
| Default sort | Newest | Sort order for map list (Newest, Top Rated, Most Copied, Difficulty) |
| Cards per page | 20 | Pagination size |
| Show difficulty as | Number | Number or label (Easy/Medium/Hard/Expert/etc.) |
| Compact mode | Off | Smaller cards, list-style layout |

### Admin / Site Settings (`/admin/settings`)

| Setting | Default | Description |
|---|---|---|
| Submissions open | On | Toggle whether new submissions are accepted |
| Auto-cache on submit | On | Automatically fetch and cache map data on submission |
| Max file size | 1 MB | Maximum `.txt` upload size |
| Rate limiting | 10/hr | Max submissions per user per hour |
| Featured maps | — | Pin specific maps to the top of the library |
| Difficulty labels | 1–2 Easy, 3–4 Medium, … | Map numeric difficulty to display labels |
| Announcement banner | — | Optional banner text shown site-wide |

---

## UI Reference — Figma (HeroUI Component Kit)

All UI components are based on the HeroUI (NextUI) Figma Kit. Adapted via Styled Components (no Tailwind).

**File:** `https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled`

| Component | Node ID | Figma URL | Usage |
|---|---|---|---|
| **TableRow** | `1:19008` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-19008) | Admin submissions queue |
| **Checkbox** | `1:20338` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-20338) | Bulk select in admin, settings toggles |
| **Table** | `1:19307` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-19307) | Admin table layout |
| **Chip** | `1:14622` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-14622) | Difficulty badges, status chips |
| **User** | `1:14358` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-14358) | Nav user display, creator attribution |
| **Tooltip** | `1:14435` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-14435) | Action button tooltips |
| **Toast** | `1:13941` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-13941) | Copy confirmation, error feedback |
| **Select** | `1:43597` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-43597) | Sort dropdown, difficulty filter |
| **Card** | `1:44402` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-44402) | MapCard component |
| **Button Group** | `1:45336` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-45336) | Card action buttons |
| **Button** | `1:45438` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-45438) | All interactive buttons |
| **Badge** | `1:55388` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-55388) | Copy count, vote count badges |
| **Alert** | `1:55932` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-55932) | Submission status banners |
| **Dark Colors** | `1:56210` | [Link](https://www.figma.com/design/3qHfpE6NISukL4fcOnMm89/Untitled?node-id=1-56210) | Color palette / design tokens |

### Key Design Tokens (from Figma)

| Token | Value | Usage |
|---|---|---|
| `background` | `#000000` | Dark mode page bg |
| `foreground` | `#ECEDEE` | Dark mode text |
| `divider` | `#ffffff26` | Borders, separators |
| `focus` | `#006FEE` | Focus rings, accent |
| **Base colors** | | |
| `default` | `#3f3f46` | Default/neutral |
| `primary` | `#006FEE` | Primary accent |
| `secondary` | `#9353d3` | Secondary accent |
| `success` | `#17c964` | Success states |
| `warning` | `#f5a524` | Warning states |
| `danger` | `#f31260` | Error/danger states |
| **Content** | | |
| `content1` | `#18181b` | Card backgrounds |
| `content2` | `#27272a` | Input backgrounds |
| `content3` | `#3f3f46` | Muted elements |
| `content4` | `#52525b` | Borders, disabled |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js (App Router, JSX — no TypeScript) |
| Styling | Styled Components |
| Auth | Supabase Auth with Discord OAuth provider |
| Database | Supabase (Postgres) |
| Storage | Supabase Storage (for uploaded `.txt` files) |
| Hosting | Vercel (recommended) or self-hosted |

---

## Database Schema (Supabase / Postgres)

### `maps`

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| title | text | |
| artist | text | |
| creator | text | |
| github_raw_url | text | Nullable (if file upload) |
| storage_path | text | Nullable (if GitHub URL) |
| cached_content | text | Cached `.txt` data |
| cached_at | timestamptz | When content was last cached |
| suggested_difficulty | int | 1–10, set by submitter |
| copy_count | int | Default 0 |
| status | text | `pending` / `approved` / `rejected` |
| submitted_by | uuid | FK → auth.users |
| reviewed_by | uuid | FK → auth.users, nullable |
| created_at | timestamptz | |
| updated_at | timestamptz | |

### `ratings`

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| map_id | uuid | FK → maps |
| user_id | uuid | FK → auth.users |
| star_rating | int | 1–5 |
| difficulty_rating | int | 1–10 |
| created_at | timestamptz | |
| updated_at | timestamptz | |

**Unique constraint:** `(map_id, user_id)` — one rating per user per map.

### `user_profiles`

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK, FK → auth.users |
| discord_username | text | |
| role | text | `user` / `admin` |
| theme | text | `light` / `dark` / `system` |
| default_sort | text | |
| cards_per_page | int | |
| difficulty_display | text | `number` / `label` |
| compact_mode | boolean | |

### `site_settings`

| Column | Type | Notes |
|---|---|---|
| key | text | PK |
| value | jsonb | Setting value |
| updated_at | timestamptz | |

---

## Page Structure

```
/                     → Home — map library grid with search, sort, filter
/map/[id]             → Individual map detail page (optional, cards may be sufficient)
/submit               → Map submission form (auth required)
/settings             → User settings
/admin                → Admin dashboard — pending submissions queue
/admin/settings       → Site-wide settings
/login                → Discord OAuth login
```

---

## API Routes (Next.js Route Handlers)

```
POST   /api/maps              → Submit a new map
GET    /api/maps               → List approved maps (paginated, sortable, filterable)
GET    /api/maps/[id]          → Get single map details
PATCH  /api/maps/[id]          → Admin: update map (approve/reject/edit)
POST   /api/maps/[id]/copy     → Increment copy count
POST   /api/maps/[id]/refresh  → Re-fetch and cache content from GitHub
POST   /api/ratings            → Submit or update a rating
GET    /api/ratings/[mapId]    → Get ratings for a map
GET    /api/settings           → Get site settings (admin)
PATCH  /api/settings           → Update site settings (admin)
```

---

## Key Implementation Notes

1. **GitHub raw fetch** — server-side only (API route) to avoid CORS. Validate URL matches `https://raw.githubusercontent.com/**/*.txt` pattern before fetching.
2. **Copy to clipboard** — use `navigator.clipboard.writeText()` with fallback.
3. **Rate limiting** — Supabase RLS policies + API-level rate limiting on submissions.
4. **RLS (Row Level Security)** — enforce read access for approved maps only; write access for own ratings; admin access for moderation.
5. **Optimistic UI** — copy count and ratings update optimistically on the client.
6. **Search** — full-text search on title, artist, creator using Postgres `tsvector`.
7. **Discord OAuth** — configured in Supabase dashboard; bot not required, just OAuth app.

---

## Phases & Tasks

> **Batching key:** Tasks in the same phase marked with the same letter (A, B, C…) can be done together in a single prompt. Tasks marked **SEQUENTIAL** depend on the previous task's output and must be handled one at a time.

---

### Phase 1 — Project Bootstrap

Everything here is foundational. Must be done first, mostly sequential.

| # | Task | Batch | Notes |
|---|---|---|---|
| 1.1 | `npx create-next-app` with App Router, JavaScript (no TypeScript), ESLint | **SEQUENTIAL** | Must run in terminal; generates the project scaffold |
| 1.2 | Install dependencies: `styled-components`, `@supabase/supabase-js`, `@supabase/ssr` | **SEQUENTIAL** | Depends on 1.1 output (package.json exists) |
| 1.3 | Configure Styled Components for Next.js (registry, `next.config.js` compiler option) + global styles + theme provider | A | |
| 1.4 | Create Supabase client utilities (`lib/supabase/client.js`, `lib/supabase/server.js`, `lib/supabase/middleware.js`) | A | |
| 1.5 | Create `.env.local.example` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | A | |
| 1.6 | Create base layout (`app/layout.jsx`) with theme provider, global styles, nav shell | A | |

**1.3–1.6 can all be done in one prompt (batch A).**

---

### Phase 2 — Database & Auth

Auth depends on the DB schema. Schema SQL can be written first, then auth wired up.

| # | Task | Batch | Notes |
|---|---|---|---|
| 2.1 | Write full Supabase migration SQL: `maps`, `ratings`, `user_profiles`, `site_settings` tables, indexes, unique constraints | A | Single `.sql` file under `supabase/migrations/` |
| 2.2 | Write RLS policies SQL: read approved maps (public), insert own ratings, admin full access, user profile self-access | A | Same or second migration file |
| 2.3 | Write seed SQL: default `site_settings` rows, one test admin user profile | A | |
| 2.4 | Create Supabase Storage bucket config for `.txt` uploads | A | Can be in the same migration or a setup script |
| 2.5 | Implement Discord OAuth sign-in flow: `/login` page, Supabase `signInWithOAuth`, callback handler | **SEQUENTIAL** | Needs working Supabase client from Phase 1 |
| 2.6 | Implement auth middleware (`middleware.ts`): refresh session, protect `/submit`, `/admin`, `/settings` routes | **SEQUENTIAL** | Depends on 2.5 auth flow working |
| 2.7 | Auto-create `user_profiles` row on first login (DB trigger or post-login API call) | **SEQUENTIAL** | Depends on 2.5–2.6 |
| 2.8 | Auth context/hook (`useUser`) + login/logout UI in nav bar | **SEQUENTIAL** | Depends on 2.5–2.7 |

**2.1–2.4 are pure SQL/config with no dependencies on each other (batch A).**
**2.5–2.8 are sequential — each depends on the previous.**

---

### Phase 3 — Map Cards & Library Page

The core browsing experience. API and UI can be partially batched.

| # | Task | Batch | Notes |
|---|---|---|---|
| 3.1 | `GET /api/maps` route handler: paginated query with sort (newest, top rated, most copied, difficulty), search (full-text on title/artist/creator), filter by difficulty range | A | |
| 3.2 | `GET /api/maps/[id]` route handler: single map with aggregated ratings | A | |
| 3.3 | Create `MapCard` styled component: title, artist, difficulty badge, creator, copy count, action buttons (Copy Link, Copy Raw, Rate) | B | |
| 3.4 | Create `MapGrid` component: responsive grid layout for cards | B | |
| 3.5 | Build home page (`app/page.tsx`): fetch maps, render grid, search bar, sort dropdown, difficulty filter, pagination controls | **SEQUENTIAL** | Depends on 3.1 (API) + 3.3–3.4 (components) |
| 3.6 | Full-text search: add `tsvector` generated column + GIN index to `maps` table, wire into 3.1 query | **SEQUENTIAL** | May refine 3.1; best done after initial list works |

**3.1–3.2 together (batch A), 3.3–3.4 together (batch B), then 3.5–3.6 sequentially.**

---

### Phase 4 — Copy System

Clipboard + server-side GitHub fetch. Tightly coupled tasks.

| # | Task | Batch | Notes |
|---|---|---|---|
| 4.1 | `POST /api/maps/[id]/copy` route: increment `copy_count`, return updated count | A | |
| 4.2 | `POST /api/maps/[id]/refresh` route: validate GitHub URL, fetch `.txt` content, update `cached_content` + `cached_at` | A | |
| 4.3 | Clipboard utility (`lib/clipboard.js`): `copyToClipboard(text)` with `navigator.clipboard` + fallback | A | |
| 4.4 | Wire Copy Link button: copy `github_raw_url`, call copy API, optimistic count bump | **SEQUENTIAL** | Depends on 4.1 + 4.3 |
| 4.5 | Wire Copy Raw button: read `cached_content` from card data → clipboard; if stale/missing, call refresh first, then copy | **SEQUENTIAL** | Depends on 4.2 + 4.3 |
| 4.6 | Refresh button on card: calls refresh API, shows loading spinner, updates cached data in UI | **SEQUENTIAL** | Depends on 4.2 |

**4.1–4.3 together (batch A), then 4.4–4.6 sequentially (each is small but depends on prior wiring).**

---

### Phase 5 — Rating System

Modal + API + display. API routes are independent, UI is sequential.

| # | Task | Batch | Notes |
|---|---|---|---|
| 5.1 | `POST /api/ratings` route: upsert rating (star + difficulty) for authenticated user | A | |
| 5.2 | `GET /api/ratings/[mapId]` route: return average star, average difficulty, vote count, current user's rating | A | |
| 5.3 | `RatingModal` styled component: star picker (1–5), difficulty slider (1–10), submit button, loading state | B | |
| 5.4 | Wire Rate button on `MapCard`: open modal, pre-fill existing rating, submit to API, optimistic UI update | **SEQUENTIAL** | Depends on 5.1–5.3 |
| 5.5 | Display aggregated ratings on `MapCard`: average stars (visual), average difficulty badge, vote count | **SEQUENTIAL** | Depends on 5.2 data shape |

**5.1–5.2 together (batch A), 5.3 alone or with minor components (batch B), then 5.4–5.5 sequentially.**

---

### Phase 6 — Map Submission

Form + validation + upload. Several independent pieces, then wiring.

| # | Task | Batch | Notes |
|---|---|---|---|
| 6.1 | `POST /api/maps` route: validate fields, validate GitHub URL (fetch + check `.txt`), handle file upload to Supabase Storage, cache content, insert with `status: 'pending'` | **SEQUENTIAL** | Complex; needs careful error handling and validation logic — best done alone |
| 6.2 | `SubmissionForm` styled component: title, artist, creator, difficulty slider, GitHub URL input, file upload dropzone, validation errors | A | |
| 6.3 | `/submit` page: auth guard, render form, handle submit, success/error feedback, redirect | **SEQUENTIAL** | Depends on 6.1 + 6.2 |

**6.2 can be built in parallel with other work, but 6.1 and 6.3 are sequential.**

---

### Phase 7 — Admin Dashboard

Protected pages. Several views can be batched.

| # | Task | Batch | Notes |
|---|---|---|---|
| 7.1 | Admin route guard: middleware or layout-level role check, redirect non-admins | **SEQUENTIAL** | Must exist before any admin page |
| 7.2 | `PATCH /api/maps/[id]` route: approve/reject/edit map (admin only) | A | |
| 7.3 | `GET /api/settings` + `PATCH /api/settings` routes: read and update `site_settings` rows | A | |
| 7.4 | `/admin` page: pending submissions list, approve/reject buttons, inline edit, bulk actions | **SEQUENTIAL** | Depends on 7.1 + 7.2 |
| 7.5 | `/admin/settings` page: form for all site settings (submissions toggle, max file size, rate limit, featured maps, difficulty labels, announcement banner) | **SEQUENTIAL** | Depends on 7.1 + 7.3 |

**7.2–7.3 together (batch A), then 7.4–7.5 sequentially after 7.1.**

---

### Phase 8 — User Settings

Straightforward CRUD on `user_profiles`.

| # | Task | Batch | Notes |
|---|---|---|---|
| 8.1 | `GET /api/user/settings` + `PATCH /api/user/settings` routes: read/update own profile preferences | A | |
| 8.2 | `/settings` page: theme toggle (light/dark/system), default sort dropdown, cards per page, difficulty display mode, compact mode toggle | A | |
| 8.3 | Wire theme into Styled Components `ThemeProvider` (persist choice, apply globally) | **SEQUENTIAL** | Depends on 8.2 setting being saveable |
| 8.4 | Apply user preferences to library page: sort default, cards per page, compact mode, difficulty labels | **SEQUENTIAL** | Depends on 8.1 data flowing into page |

**8.1–8.2 together (batch A), then 8.3–8.4 sequentially.**

---

### Phase 9 — Polish & Hardening

All independent quality tasks. Most can be batched aggressively.

| # | Task | Batch | Notes |
|---|---|---|---|
| 9.1 | Loading skeletons for map cards, submission form, admin queue | A | |
| 9.2 | Error boundaries + toast notifications for API failures | A | |
| 9.3 | Responsive design pass: mobile card layout, nav hamburger, form stacking | A | |
| 9.4 | SEO: `metadata` exports on all pages, OpenGraph tags, sitemap | A | |
| 9.5 | Rate limiting: API-level throttle on `/api/maps` POST and `/api/ratings` POST | B | |
| 9.6 | Input sanitization: XSS protection on all user-submitted text fields | B | |
| 9.7 | Accessibility pass: focus management, ARIA labels, keyboard nav on modals | B | |
| 9.8 | Empty states: no maps found, no search results, no pending submissions | A | |
| 9.9 | Final review: remove test data, verify RLS policies, check env vars, test OAuth flow end-to-end | **SEQUENTIAL** | Last task |

**9.1–9.4 + 9.8 together (batch A), 9.5–9.7 together (batch B), 9.9 alone last.**

---

### Summary: Prompt Count Estimate

| Phase | Prompts | Description |
|---|---|---|
| 1 — Bootstrap | 3 | Terminal setup → install → batch config |
| 2 — DB & Auth | 3 | Batch SQL → sequential auth (3 steps condensed) |
| 3 — Library | 4 | API batch → component batch → page → search |
| 4 — Copy | 4 | Batch utilities → 3 wiring steps |
| 5 — Rating | 4 | API batch → modal → 2 wiring steps |
| 6 — Submission | 3 | Form component → API route → page wiring |
| 7 — Admin | 4 | Guard → API batch → queue page → settings page |
| 8 — Settings | 3 | API + page batch → theme → preferences |
| 9 — Polish | 3 | UI batch → security batch → final review |
| **Total** | **~31** | |
