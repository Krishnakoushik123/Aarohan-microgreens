# Aarohan Microgreens

Full-stack web application for **Aarohan Microgreens**—showcasing locally cultivated microgreens, nutrition and recipe guidance, customer and B2B pack ordering, wholesale partnership enquiries, a server-backed AI botanical assistant, and a protected Supabase-backed Admin Console.

## Key Business Rules

- **Direct Local Hub Pickup (No Door Delivery):** Customers and businesses submit order requests with their phone number and neighbourhood. The Aarohan team contacts them within **24 hours** to confirm availability and share the nearest selling hub.
- **Authoritative Server-Side Pricing:**
  - **Individual Normal Pack (50g single variety):** ₹30
  - **Individual Mixed Pack (75g assorted):** ₹50
  - **B2B Normal Pack (50g single variety):** ₹50
  - **B2B Mixed Pack (75g assorted):** ₹70
- **Initial Order Status:** All customer orders, B2B orders, and wholesale enquiries start in **Pending** status and are never auto-confirmed.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, `src/proxy.ts`) + React 19 + TypeScript
- **Styling & Motion:** Tailwind CSS v4 (`@tailwindcss/turbopack`) + Framer Motion + Lucide Icons
- **Validation & Security:** Zod schemas, idempotency deduplication, `proxy.ts` route protection, server-side Supabase Auth & service-role operations
- **Database:** Supabase PostgreSQL with Row Level Security (RLS)
- **AI Assistant:** Server-side integration supporting Google Gemini (`GEMINI_API_KEY`), OpenAI (`OPENAI_API_KEY`), or Anthropic (`ANTHROPIC_API_KEY`)

## Environment Variables

Copy `.env.example` to `.env.local` and configure the variables below:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase public anon key (used for public `varieties` reads and SSR auth cookies) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only service role key (never exposed to client components) |
| `ADMIN_EMAIL` | Recommended | Email allowed to sign into `/admin` (or set `user_metadata.role = "admin"` in Supabase Auth) |
| `AI_PROVIDER` | Optional | `gemini`, `openai`, or `anthropic` |
| `GEMINI_API_KEY` | Optional* | Google Gemini API key for live AI assistant |
| `OPENAI_API_KEY` | Optional* | OpenAI API key for live AI assistant |
| `ANTHROPIC_API_KEY` | Optional* | Anthropic API key for live AI assistant |

\*At least one AI provider key is needed for live conversational AI responses. When no key is configured, the assistant UI clearly reports the configuration requirement and shows a static botanical reference guide.

## Database Setup (Supabase)

Run the SQL migrations in `supabase/migrations/` in order inside the **Supabase SQL Editor**:

1. `supabase/migrations/001_initial_schema.sql` — `varieties`, `customer_orders`, `order_items`, triggers, and base RLS policies.
2. `supabase/migrations/002_add_inventory.sql` — Adds `stock_quantity` inventory tracking.
3. `supabase/migrations/003_b2b_orders.sql` — Adds `b2b_orders` and `b2b_order_items`.
4. `supabase/migrations/004_wholesale_enquiries_and_seeds.sql` — Adds `wholesale_enquiries`, tightens admin RLS policies, and seeds the 6 signature microgreen varieties (`Radish`, `Broccoli`, `Sunflower`, `Mustard`, `Fenugreek`, `Pea Shoots`).

### Creating an Admin User

1. In Supabase Dashboard → **Authentication → Users**, create a user with email & password.
2. Either set `ADMIN_EMAIL` to that email in `.env.local` / Vercel, or assign `{"role": "admin"}` in the user's `user_metadata`.
3. Sign in at `/admin/login`.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification Commands

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel** (Next.js preset is detected automatically).
3. Add all required environment variables from `.env.example` under **Project Settings → Environment Variables**.
4. Deploy. Verify `/api/health` returns `200 OK` (`database: "connected"`) and sign in at `/admin/login`.
