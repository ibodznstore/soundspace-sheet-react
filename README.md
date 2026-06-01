# SoundSpace Sheet React

Next.js app for browsing, submitting, rating, and managing SoundSpace sheet maps.

## Local Setup

Install dependencies:

```bash
npm install
```

Create `.env.local` from `.env.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
```

Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Supabase Setup

Run the SQL files in this order from the Supabase SQL Editor:

```text
supabase/migrations/00001_initial_schema.sql
supabase/migrations/00002_rls_policies.sql
supabase/migrations/00003_storage_bucket.sql
supabase/migrations/00004_auto_create_profile.sql
supabase/migrations/00005_maps_with_ratings_view.sql
supabase/migrations/00006_increment_copy_count_fn.sql
supabase/seed.sql
```

## Vercel Deployment

Add these environment variables in Vercel:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
```

Then deploy the project as a Next.js app.
