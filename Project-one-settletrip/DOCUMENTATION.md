# SettleTrip Documentation

SettleTrip is a responsive trip and shared-expense manager for trips, events, flatshares, commutes, and other group activities. It helps people create a trip, add participants, record expenses, review spending, and clear payments through a simple split or individual-payment workflow.

The application supports both:

- Guest mode, with data stored locally in the current browser/device.
- Authenticated mode, with data stored in Supabase and protected by Supabase Auth and PostgreSQL Row-Level Security (RLS).

The production application is deployed on Vercel and uses Supabase Cloud for authentication and the database.

## Product capabilities

### Dashboard

- Shows live totals for the selected trip or available workspace.
- Displays total spending, pending spending, trip count, and recent expenses.
- Recent expenses appear newest-first.
- Includes a quick link to the AI Assistant and Add Expense flow.
- Shows the compact guest-mode notice only on the Dashboard.

### Trips and participants

- Create, edit, and delete trips.
- Add participants as open text fields while creating or editing a trip.
- Store participant name, optional email, and optional phone.
- Configure the trip currency from a supported currency list.
- Set an optional end date; open-ended trips are supported.
- Show the participant count on each trip card.
- Delete a trip and its associated expenses, participants, settlements, and orphaned payment transactions.

### Expenses

- Create, update, and delete pending expenses.
- Associate every expense with the globally selected trip.
- Record the expense date/time entered by the user.
- Automatically record the saved timestamp when an expense is created.
- Show expense date/time, recorded date/time, and cleared date/time where applicable.
- Prevent editing or deleting cleared expenses.
- View expenses as a list or responsive calendar.
- Open calendar expenses in an inline detail dialog.
- Use colored status badges for pending and cleared expenses.
- Display the newest expenses first.

### Settlement and payment history

- Select one or multiple pending expenses for a payment transaction.
- Split the selected total among participants, with all participants selected by default.
- Deselect participants and recalculate the displayed share.
- Select one participant as the individual payer for a full payment.
- Review a payment summary before confirmation.
- Mark selected expenses as cleared in one transaction.
- Prevent already-cleared expenses from being paid again.
- Group history hierarchically as:

  `Payment transaction → Settlement/expense → Participants`

- Show settlement date/time, payment method, total, participant allocations, and payment status.
- Display newest settlements and payment transactions first.

Partial payment is intentionally not part of the current settlement workflow.

### Authentication and guest mode

#### Guest mode

Guests can use the core trip, participant, expense, and settlement features without signing in. Guest data is stored in browser `localStorage` and is isolated from Supabase account data.

Guest data is device-local, so it can be lost when browser storage is cleared and is not automatically available on another device. Guests should sign in when they need account-backed history and cross-device access.

#### Authenticated mode

Authenticated users sign in with Supabase Auth. Their trips, participants, expenses, settlements, splits, and payment transactions are saved in Supabase. Access is controlled by RLS policies and the authenticated user session.

Authenticated users can also manage their profile, account settings, theme preference, and sign out through the profile menu.

### AI Assistant

The AI Assistant is available from the Dashboard and the main navigation.

- Uses the OpenRouter SDK from a server-side API route.
- Uses the `openrouter/free` model route.
- Streams responses for faster perceived response time.
- Uses the current selected trip and permitted application data as context.
- Supports guest-session context without exposing authenticated data.
- Removes internal identifiers from the context before sending it to the model.
- Does not create or change trips, expenses, or settlements.
- Provides read-only guidance and directs users to the relevant page for actions.
- Keeps chat history in browser storage and supports new chat, rename, and delete actions.
- Formats responses with headings, bullets, numbered items, and emphasis.

AI-parsed or suggested information must not be treated as a database write. Users should verify important amounts and actions in the application screens.

### UI, responsive behavior, and PWA

- Mobile-first responsive layout.
- Shared sticky top header with the SettleTrip logo and profile control.
- Desktop left navigation rail.
- Mobile fixed bottom navigation for Dashboard, Trips, Add, Settle, and AI.
- Light and dark themes.
- Default theme follows the device preference.
- A manually selected theme is saved locally under `settletrip-theme`.
- Installable PWA with `public/manifest.webmanifest`, icons, and a service worker.
- The service worker does not cache API responses or authenticated user data.
- Report timestamps use the format:

  `DD-MON-YYYY HH12:MI:SS AM`

  Example: `31-DEC-2026 03:00:00 PM`.

## Technology stack

| Area | Technology |
| --- | --- |
| Frontend | Next.js 15 App Router, React 19, TypeScript |
| Styling | CSS modules and shared global CSS |
| Icons | `lucide-react` |
| Authentication | Supabase Auth with `@supabase/ssr` |
| Database | Supabase PostgreSQL |
| Authorization | PostgreSQL Row-Level Security policies |
| AI | `@openrouter/sdk`, server-side streaming API route |
| Hosting | Vercel |
| Offline/install support | Web App Manifest and service worker |

## Architecture

```text
Browser
  ├─ Next.js pages and shared components
  ├─ Supabase browser client for auth/session operations
  ├─ Guest localStorage repositories
  └─ PWA service worker

Next.js server/API routes
  ├─ Supabase server client using request cookies
  ├─ Authenticated database reads/writes
  ├─ Guest-safe AI context handling
  └─ OpenRouter server proxy and streaming response

Supabase
  ├─ Auth users
  ├─ PostgreSQL tables and functions
  ├─ RLS policies
  └─ Activity/audit triggers
```

### Main application routes

| Route | Purpose |
| --- | --- |
| `/` | Dashboard and recent spending |
| `/trips` | Trip and participant management |
| `/expenses` | Expense CRUD, list, and calendar |
| `/settle` | Pending expense settlement and history |
| `/assistant` | AI chat assistant |
| `/login` | Supabase email/password sign in and guest continuation |
| `/signup` | Account registration |
| `/profile` | Authenticated profile management or guest profile prompt |
| `/settings` | Theme and session/privacy settings |
| `/auth/callback` | Supabase authentication callback |

### API routes

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/dashboard` | `GET` | Dashboard totals, trips, and recent expenses |
| `/api/trips` | `GET`, `POST`, `PUT`, `DELETE` | Trip CRUD |
| `/api/trips/[tripId]/contacts` | `GET`, `POST`, `DELETE` | Open participant/contact management |
| `/api/trips/[tripId]/members` | `GET`, `POST`, `DELETE` | Authenticated profile membership management |
| `/api/expenses` | `GET`, `POST`, `PUT`, `DELETE` | Expense CRUD and split creation |
| `/api/settlements` | `GET`, `POST` | Pending expenses and settlement history/single settlement support |
| `/api/settlements/bulk` | `POST` | One payment transaction for multiple expenses |
| `/api/profiles` | `GET`, `POST` | Current profile and profile management |
| `/api/ai/chat` | `POST` | Server-side OpenRouter streaming chat |

## Database model

The main tables are:

- `profiles`: Account profile information and role.
- `trips`: Trip/cycle name, dates, currency, status, and owner.
- `trip_members`: Authenticated profile membership and role per trip.
- `trip_contacts`: Open participant records entered directly into a trip.
- `expenses`: Expense title, amount, trip, expense timestamp, recorded timestamp, payer, status, and clearout audit fields.
- `expense_splits`: Participant share amounts and cleared state.
- `settlements`: Participant-level settlement rows linked to an expense and payment transaction.
- `payment_transactions`: One payment-level record that groups settlement rows.
- `activity_logs`: Trigger-created audit records for trips, expenses, and settlements.

Important relationships:

```text
Trip
  ├─ trip_members
  ├─ trip_contacts
  └─ expenses
       ├─ expense_splits
       └─ settlements
            └─ payment_transactions
```

The trip delete function `public.delete_trip_with_data(uuid)` cleans up trip-owned expenses, settlements, contacts, members, and payment transactions that are no longer referenced.

## Authorization and RLS

RLS is enabled for the core public tables. The policies generally allow:

- A user to manage trips they own.
- Trip members to view trips and related records they are authorized to see.
- Expense creators to create, update, and delete their expenses.
- Authorized trip users to view expense splits and settlements.
- Users to create/view their own payment transactions.
- The configured superadmin role to manage or view all supported records.

The superadmin migration recognizes the account email configured in the SQL migration and sets its profile role to `superadmin`. Review that migration before changing the account or deploying to a different organization.

RLS is only one part of access control. API routes also obtain the current Supabase user from server cookies and return `401` for unauthenticated database requests.

## Guest storage keys

Guest data currently uses browser `localStorage` keys in `lib/guest-storage.ts`:

- `settletrip-guest-trips`
- `settletrip-guest-expenses`
- `settletrip-guest-people`
- `settletrip-guest-settlements`
- `settletrip-selected-trip`
- `settletrip-expenses-view`
- `settletrip-theme`
- `settletrip-ai-chats`
- `settletrip-ai-session-id`

Do not use guest storage as a backup for server data. It is intended for the current browser only.

## Environment variables

Create `.env.local` for local development and configure the same variables in Vercel Project Settings. Never commit real credentials.

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
OPENROUTER_API_KEY=your-openrouter-api-key
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Required only by server code that uses lib/supabase/admin.ts.
# Never expose this key to the browser.
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Notes:

- Only the Supabase URL and publishable/anon key may use the `NEXT_PUBLIC_` prefix.
- `OPENROUTER_API_KEY` must only be read by server routes.
- `SUPABASE_SERVICE_ROLE_KEY` must remain server-only and bypasses RLS; use it only where explicitly required.
- The old direct PostgreSQL connection string is not required by the normal Next.js runtime. Supabase client access is used instead.

## Local development

### Prerequisites

- Node.js compatible with the project’s Next.js version.
- A Supabase project.
- An OpenRouter API key if AI chat is required.

### Setup

```bash
npm install
```

Copy `.env.example` to `.env.local` and provide the values for the local environment.

Apply the SQL migrations to the target Supabase project in filename order. This can be done with the Supabase CLI when the repository is linked, or by running the migration SQL in the Supabase SQL Editor.

Start the development server:

```bash
npm run dev
```

The app is normally available at `http://localhost:3000`.

### Verification commands

```bash
npm run typecheck
npm run lint
npm run build
```

The current package does not define an automated `npm test` or Playwright script. Add a test runner and browser configuration before relying on automated end-to-end coverage in CI.

## Vercel deployment

1. Import the repository into Vercel.
2. Use the project root as the Vercel root directory.
3. Set the production environment variables listed above.
4. Use the standard Next.js build command:

   ```bash
   npm run build
   ```

5. In Supabase Authentication settings, set the Site URL to the Vercel production URL.
6. Add the callback URL:

   ```text
   https://your-vercel-domain.example/auth/callback
   ```

7. If preview deployments are used, add the required preview callback URLs as well.
8. Redeploy after changing environment variables.

The application is installable as a PWA only when served over HTTPS, which Vercel provides for production deployments. On a compatible mobile browser, use **Install app** or **Add to Home Screen**.

## Migration and production safety

- Apply migrations in order and keep the migration files under version control.
- Review `005_workflow_fixes.sql` before applying it to an existing database. It contains a `TRUNCATE` statement intended for the earlier seeded-data cleanup and can remove existing records.
- Verify RLS policies and grants in the Supabase project after migrations are applied.
- Do not run destructive cleanup functions or SQL manually without first verifying the target trip and backup requirements.
- The trip deletion function is owner-scoped for authenticated users; guest deletion is a localStorage cleanup operation.
- Database mutations should remain server-authorized and should not be moved into client-only code.

## User guide

### Guest workflow

1. Open SettleTrip and continue as guest.
2. Create a trip and optionally add participants.
3. Select the trip from the global Trip selector.
4. Add expenses from the Expenses page.
5. Open Settle up, select pending expenses, choose a settlement method, review, and confirm.
6. Sign in when account-backed, cross-device history is needed.

### Authenticated workflow

1. Sign up or sign in.
2. Create or select a trip.
3. Add open contacts or authenticated members as appropriate.
4. Record expenses for the selected trip.
5. Settle pending expenses and review the payment history.
6. Use Profile and Settings for account and appearance preferences.

## Troubleshooting

### `Authentication required`

The API did not receive a valid Supabase session. Check that the user is signed in, Supabase Auth cookies are enabled, and the Supabase URL/key are correct. Guest-supported pages fall back to local storage where implemented.

### `permission denied for table ...`

Confirm that the relevant migration files were applied, the authenticated role has the required grants, and the RLS policy allows the current user to access the row. PostgreSQL grants do not replace RLS policies, and RLS policies do not replace grants.

### AI assistant unavailable

Check `OPENROUTER_API_KEY`, the Vercel environment scope, deployment logs, and OpenRouter rate limits. The API intentionally returns a friendly error when the free model or service is unavailable.

### Guest data is missing

Guest data is stored in browser storage. Check that the same browser/device is being used and that site data has not been cleared or blocked. Guest data is not a server backup.

### A date appears blank in an edit form

Date inputs use the browser-native `YYYY-MM-DD` value, while reports use the formatted display value. Keep those representations separate when adding new date fields or card actions.

## Repository layout

```text
app/
  page.tsx                         Dashboard
  trips/page.tsx                   Trip and participant management
  expenses/page.tsx                Expense management and calendar
  settle/page.tsx                  Settlement workflow and history
  assistant/page.tsx               AI chat interface
  api/                             Server API routes
  layout.tsx                       Metadata, auth provider, PWA registration
  globals.css                      Shared design system

components/
  app-page.tsx                     Shared page shell and navigation context
  site-navigation.tsx              Desktop/mobile navigation
  trip-selector.tsx                Global trip selection
  auth-session.tsx                 Supabase auth session provider
  expense-calendar.tsx             Expense calendar and detail dialog
  profile-menu.tsx                 Profile, theme, and sign-out menu

lib/
  guest-storage.ts                 Guest-mode local repositories
  date-format.ts                   Shared report date/time formatting
  supabase/                        Browser, server, admin, and database types

supabase/migrations/
  *.sql                            Schema, RLS, grants, workflow, and cleanup migrations

public/
  manifest.webmanifest             PWA manifest
  sw.js                            Service worker
  icon-192.svg, icon-512.svg       PWA icons
```

