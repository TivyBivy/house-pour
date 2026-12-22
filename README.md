# House Pour

**House Pour** is a mobile-first, installable Progressive Web App (PWA) for home bartenders—combining a dimly lit cocktail bar menu aesthetic with a private bar inventory, **recursive hierarchical ingredient-tag matching**, AI-ready **Export Ingredients**, and a shared **Community** recipe list evaluated against your own shelf.

---

## Key Features

- **Hierarchical Tag Taxonomy & Bottle Matching**:
  - Multi-level cocktail tree (`Spirit → Rum → Jamaican Rum / Overproof Rum`, `Whiskey → Bourbon → High-Rye Bourbon`, `Fortified Wine → Vermouth → Sweet Vermouth`, `Liqueur → Amaro → Campari`, `Bitters`, `Syrups`, `Fresh & Prep`, `House Infusions → Fat-Washed`).
  - Attach one or more tags to any bottle or house infusion (e.g., `Smith & Cross` tagged `["Jamaican Rum", "Overproof Rum"]`, `Brown Butter-Washed Bourbon` tagged `["Bourbon", "Fat-Washed"]`).
  - Broad recipe calls (`Rum`, `Whiskey`, `Gin`) automatically inherit specific child bottles, while specific calls (`Jamaican Rum`) require a matching bottle.
  - **Match Transparency**: Inside the Recipe Detail Drawer, see *which* bottle satisfied each ingredient and switch between multiple matching bottles in your bar.
- **Export Ingredients Mode (for AI & Sharing)**:
  - Editable opening prompt line with 5 one-tap presets (*Unique cocktail*, *3 riffs on a classic*, *Warm / hot cocktail*, *Spirit-forward & boozy*, *Low-ABV & refreshing*) + save personal default.
  - Category checkboxes, bottle tag toggle, batch/flavor notes toggle, Bullet vs Compact format, live preview + character count, **Copy for AI**, and native **Web Share API** (`navigator.share` with clipboard fallback).
- **4-Tab Mobile-First PWA**:
  - **Make**: Sticky search, `Can Make Now` / `Missing 1` / `All` readiness pills, Drink Style & Base Spirit multi-select chips, **Dealer's Choice** randomizer, and collapsible **What to Buy Next** insight bar.
  - **My Bar**: Bottles & Pantry collapsible categories, 1-tap In-Stock/Empty toggles, Fresh & House Prep quick toggles, Infusions & Fat-Washes with batch dates, and integrated Shopping List.
  - **Community**: `House Curated` vs `All Community` toggle evaluated live against *your* private bar inventory, plus 1-tap **Fork to My Recipes**.
  - **Profile**: Supabase Auth (Email/Password + Google OAuth), starter loaders, `oz`/`ml` default, Dark/Light bar menu theme toggle, Custom Tag Hierarchy Manager, and full JSON Backup & Import.
- **Dual-Mode Architecture**:
  - Runs live against **Supabase** (Postgres + Auth + strict RLS) when `.env` keys are configured and signed in.
  - Automatically falls back to a pre-seeded **localStorage Demo Mode** when env vars are unset (or while signed out) so the full UI and hierarchical matching work immediately.

---

## Tech Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **Backend**: Supabase Postgres, Supabase Auth, Row Level Security (RLS)
- **Testing**: Vitest
- **PWA**: `manifest.webmanifest`, offline Service Worker (`public/sw.js`), custom home-screen icons

---

## Local Development

```bash
npm install
npm run dev
```

### Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
# Legacy anon key is also supported as a fallback:
# VITE_SUPABASE_ANON_KEY=your_anon_jwt_here
```

Leave `.env` unset to run entirely in seeded **localStorage Demo Mode**.

---

## Supabase Setup & Migrations

All database migrations live under `supabase/migrations/`:

1. `0001_initial_schema.sql` — Normalized tables (`profiles`, `tags`, `bar_items`, `recipes`, `recipe_ingredients`, `user_recipe_meta`, `shopping_list_items`), FK/RLS/GIN indexes, `private` schema helper triggers (auto-profile creation, admin escalation guard, tag cycle guard), and strict RLS policies.
2. `0002_seed_global_tags.sql` — 118 global hierarchical cocktail tags.
3. `0003_seed_curated_recipes.sql` — 12 curated House classic recipes.

To push migrations to a new Supabase project using the Supabase CLI:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

### Enabling Optional Google OAuth
1. In the Supabase Dashboard, open **Authentication → Providers → Google**.
2. Add your Google OAuth Client ID and Client Secret, and configure the authorized redirect URL (`https://<project-ref>.supabase.co/auth/v1/callback`).
3. Add your deployed frontend URL to **Authentication → URL Configuration → Redirect URLs**.

---

## Testing & Production Build

```bash
# Run unit tests (tag hierarchy, matching engine, parser, export formatter, unit conversion)
npx vitest run

# Typecheck and build production bundle
npm run build
npm run preview
```

---

## Deployment

House Pour is a static Vite PWA bundle (`dist/`) backed by Supabase:

- **Vercel / Netlify / Cloudflare Pages**: Connect the repository, set build command `npm run build` and output directory `dist`, and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in project environment settings.
- **PWA Install**: Once deployed over HTTPS, open on iOS Safari (**Share → Add to Home Screen**) or Android Chrome (**Install App** prompt in Profile or browser menu).
