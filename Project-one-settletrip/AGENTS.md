# Agent.md — SettleTrip

Operating specification for AI coding agents building, extending, and deploying **SettleTrip** — a dynamic, date-anchored, multi-person trip and shared-living expense tracker with flexible splitting, clear Pending vs. Cleared accounting, and a context-aware OpenRouter AI assistant.

## 1. Project Summary

- **Product Name:** **SettleTrip** — city-agnostic, currency-configurable, and group-agnostic for any shared trip, commute, flatshare, or event.
- **Core Workflows:**
  1. **Trips & Cycles:** Create trips or recurring cycles anchored by `start_date` and `end_date` (e.g., weekly commute, weekend getaway, monthly household), with optional `origin`/`destination` and custom base `currency`.
  2. **Dynamic Membership:** Add, remove, or invite any number of participants per trip with role support (`owner`, `member`).
  3. **Flexible Expense Splitting:** Log expenses by date with `equal`, `subset`, `exact`, `percentage`, or `personal` split modes.
  4. **Pending vs. Cleared Accounting:** Automatically compute net balances, simplify debts to the fewest transfers, and settle via configurable payment methods.
  5. **Period Dashboards:** Filter and aggregate spend across **Weekly**, **Monthly**, **Custom Date Range**, and **All-Time** scopes.
  6. **Context-Aware AI Assistant (OpenRouter):** Server-proxied chatbot that parses free-form notes into structured expense drafts, flags balance or total mismatches, answers spending questions grounded in DB records, and drafts shareable settlement summaries.

## 2. Architecture & Tech Stack

- **Frontend & API:** Next.js (App Router, TypeScript), Tailwind CSS.
- **Database & Auth:** Supabase (PostgreSQL, Auth, Row-Level Security).
- **AI Gateway:** OpenRouter (`/api/v1/chat/completions`) called exclusively from server routes.
- **Validation:** Zod for all API payloads and structured AI outputs.
- **Hosting:** Vercel + Supabase Cloud.

## 3. UI/UX & Design Standards (Flat Trip Manager)

- **Flat Design System:** `1px` hairline borders, subtle tint surfaces, high-contrast status chips (`Pending`, `Cleared`, `Open`, `Settled`), zero heavy drop shadows.
- **Typography:** Tabular numerals (`font-variant-numeric: tabular-nums`) for all monetary amounts and balances.
- **Mobile-First Navigation:** Fixed thumb-zone bottom bar on mobile (`Dashboard`, `Trips`, `Add`, `AI`, `Settle`); responsive sidebar rail on desktop (`>= 1024px`).
- **Fast Workflows:** Quick-add sheet defaults to the active trip, last used date, trip currency, and equal split; URL-synced filters for instant navigation and shareable views.

## 4. Database Schema (PostgreSQL)

```sql
create table profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text unique,
  phone text,
  default_currency text not null default 'USD',
  created_at timestamptz not null default now()
);

create table trips (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  origin text,
  destination text,
  currency text not null default 'USD',
  start_date date not null,
  end_date date not null,
  status text not null default 'open' check (status in ('open', 'settled')),
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create table trip_members (
  trip_id uuid not null references trips(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (trip_id, profile_id)
);

create table expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references trips(id) on delete set null,
  expense_date date not null,
  title text not null,
  category text not null default 'general',
  amount numeric(12,2) not null check (amount > 0),
  currency text not null default 'USD',
  paid_by uuid not null references profiles(id),
  split_type text not null default 'equal'
    check (split_type in ('equal', 'subset', 'exact', 'percentage', 'personal')),
  status text not null default 'pending' check (status in ('pending', 'cleared')),
  notes text,
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now()
);

create table expense_splits (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references expenses(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  share_amount numeric(12,2) not null check (share_amount >= 0),
  is_cleared boolean not null default false,
  unique (expense_id, profile_id)
);

create table settlements (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references trips(id) on delete set null,
  from_profile uuid not null references profiles(id),
  to_profile uuid not null references profiles(id),
  amount numeric(12,2) not null check (amount > 0),
  currency text not null default 'USD',
  method text not null default 'cash',
  settled_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now(),
  check (from_profile <> to_profile)
);

create index idx_expenses_date on expenses (expense_date desc);
create index idx_expenses_trip_date on expenses (trip_id, expense_date desc);
create index idx_splits_profile_cleared on expense_splits (profile_id, is_cleared);
```

## 5. Financial & Settlement Invariants

- **Exact Split Sum:** `sum(expense_splits.share_amount)` must equal `expenses.amount`; assign rounding remainders deterministically to the payer.
- **Net Balance Formula:** `total_paid - total_share + net_settlement_adjustments` scoped by active trip, currency, and date window.
- **Transactional Closeout:** Recording a settlement and marking covered splits/trips as `cleared` must run inside a single database transaction.
- **No Fabricated Data:** Flag discrepancies (e.g., pasted total mismatching itemized lines) instead of inventing missing entries.

## 6. Repository Layout

```text
app/
  layout.tsx
  page.tsx
  trips/page.tsx
  trips/[tripId]/page.tsx
  assistant/page.tsx
  api/
    trips/route.ts
    trips/[tripId]/settle/route.ts
    expenses/route.ts
    expenses/bulk-import/route.ts
    settlements/route.ts
    ai/chat/route.ts
components/
  ui/
  dashboard/
  trips/
  ai/
lib/
  db/
  finance/
  ai/
```

## 7. Agent Guardrails

- **Secrets:** Keep `OPENROUTER_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` strictly server-side.
- **Human-in-the-Loop Writes:** AI-parsed expenses and settlement suggestions must render as preview drafts requiring explicit user confirmation before writing to PostgreSQL.
- **Bounded AI Context:** Inject only aggregated metrics and filtered records for the active trip/date scope into OpenRouter requests.
- **Multi-Currency Safety:** Never sum amounts across different currencies without an explicit conversion rate.
- **Verification:** Run typecheck, lint, and unit tests for split/settlement math after every change.

## 8. Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENROUTER_API_KEY=
OPENROUTER_MODEL=openrouter/free
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 9. Agent Execution Commands

```bash
npm install
npx next typegen && npm exec tsc -- --noEmit
npm run lint
npm test
npm run build
```