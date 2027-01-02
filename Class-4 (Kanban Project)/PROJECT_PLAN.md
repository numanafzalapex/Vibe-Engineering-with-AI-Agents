# Project Plan: Kanban Project MVP

## 1. Executive Summary & Objectives

This document defines the architecture, scope, implementation phases, success criteria, risk management, and deployment strategy for the **Kanban Project MVP**, built in strict alignment with `agents.md` and modern web engineering standards.

### Core Objectives
- Deliver a clean, responsive, accessible, production-ready Kanban web application inside `frontend/` using the latest Next.js (App Router), React, and TypeScript.
- Provide an intuitive, Google Material Design-inspired interface with vibrant three-color contrast (`Cobalt Blue`, `Vibrant Teal`, `Warm Coral`) and full **Day** and **Night** modes.
- Keep the codebase simple, modular, configuration-driven, and free of over-engineering, unrequested features, persistence, authentication, or emojis.
- Validate correctness through rigorous Vitest unit tests and comprehensive Playwright end-to-end integration tests, leaving the production/dev server running and verified.

---

## 2. Scope Definition

### In-Scope (MVP)
- Single Kanban board loaded with realistic dummy data on initial render.
- **Five fixed columns** (configuration-driven defaults) that can be renamed inline.
- Cards containing **title**, **details**, and **responsible person** (assignee) only.
- Smooth pointer and keyboard **drag-and-drop** (plus accessible single-pointer column move control) to move cards within and across columns.
- **Add card** modal workflow using native `<dialog>` semantics and accessible form validation.
- **Delete card** action on each card.
- **Day and Night** theme support respecting OS color scheme by default with an instant header toggle.
- Unit tests (Vitest) and E2E integration tests (Playwright).

### Out-of-Scope (Explicitly Excluded)
- Data persistence (no database, backend API, or `localStorage` board storage).
- User login, authentication, or multi-board management.
- Archive, search, filtering, priority tags, due dates, comments, or attachments.

---

## 3. Architecture Decisions

| Decision Area | Choice | Rationale |
| :--- | :--- | :--- |
| Framework | Next.js 16 (App Router) + React 19 + TypeScript | Latest idiomatic React/Next.js stack with strict type safety and fast dev/build pipeline. |
| Styling & Theme | Tailwind CSS v4 + CSS custom properties with `color-scheme` and `light-dark()` (plus `prefers-color-scheme` fallback) | Clean Material 3 tonal tokens, automatic native UI theming, zero runtime CSS-in-JS overhead. |
| Drag and Drop | `@dnd-kit/core` + `@dnd-kit/sortable` | Lightweight, React 19 compatible, supports pointer + keyboard sensors and `DragOverlay`. |
| Icons | `lucide-react` | Crisp, consistent stroke icons with zero emoji usage. |
| State Management | Pure `useReducer` (`boardReducer.ts`) | Simple, predictable, framework-independent state transitions; trivial to unit test without mocking. |
| Modals | Native `<dialog>` via `showModal()` | Built-in top-layer stacking, focus containment, backdrop, and `Esc` dismissal per Modern Web Guidance. |
| Configuration | `src/config/board.config.ts` & `src/config/theme.config.ts` | Centralizes fixed column definitions, team assignees, color tokens, and initial dummy data. |
| Testing | Vitest (unit) + Playwright (E2E) | Fast isolated logic verification paired with real Chromium browser integration testing. |

---

## 4. Target Project Structure

```text
Class 4/
├── agents.md
├── PROJECT_PLAN.md
├── README.md
└── frontend/
    ├── package.json
    ├── next.config.ts
    ├── tsconfig.json
    ├── vitest.config.ts
    ├── playwright.config.ts
    ├── README.md
    ├── src/
    │   ├── app/
    │   │   ├── globals.css
    │   │   ├── layout.tsx
    │   │   └── page.tsx
    │   ├── config/
    │   │   ├── board.config.ts
    │   │   └── theme.config.ts
    │   ├── types/
    │   │   └── kanban.ts
    │   ├── state/
    │   │   └── boardReducer.ts
    │   ├── lib/
    │   │   ├── initials.ts
    │   │   └── theme.ts
    │   └── components/
    │       ├── HeaderBar.tsx
    │       ├── KanbanBoard.tsx
    │       ├── KanbanColumn.tsx
    │       ├── KanbanCard.tsx
    │       └── AddCardDialog.tsx
    └── tests/
        ├── unit/
        │   ├── boardReducer.test.ts
        │   └── initials.test.ts
        └── e2e/
            └── kanban.spec.ts
```

---

## 5. Implementation Phases, Deliverables & Success Criteria

### Phase 1: Project Planning & Architecture Design
- **Deliverables**: `PROJECT_PLAN.md` defining scope, architecture, file layout, phases, risks, and deployment strategy.
- **Success Criteria**:
  - [x] `PROJECT_PLAN.md` created at workspace root with clear deliverables and checkable criteria.
  - [x] Zero emojis in documentation and alignment with every constraint in `agents.md`.

### Phase 2: Scaffolding & Tooling Setup
- **Deliverables**: Next.js TypeScript app inside `frontend/` with `@dnd-kit/core`, `@dnd-kit/sortable`, `lucide-react`, `vitest`, and `@playwright/test` configured.
- **Success Criteria**:
  - [x] `frontend/` builds cleanly with TypeScript strict mode (`npm run build` / `tsc --noEmit`).
  - [x] Vitest and Playwright configurations execute without setup errors.
  - [x] Configuration files (`board.config.ts`, `theme.config.ts`) and TypeScript types (`kanban.ts`) created.

### Phase 3: Core Logic & Rigorous Unit Testing
- **Deliverables**: `boardReducer.ts`, `initials.ts`, `theme.ts`, and unit test suites under `tests/unit/`.
- **Success Criteria**:
  - [x] Reducer supports `ADD_CARD`, `DELETE_CARD`, `MOVE_CARD`, and `RENAME_COLUMN` cleanly without mutation.
  - [x] Column count remains strictly fixed at 5; empty/whitespace column renames are rejected safely.
  - [x] All unit tests pass 100% (`npm run test:unit`).

### Phase 4: Material Design UI, Accessibility & Day/Night Mode
- **Deliverables**: `HeaderBar`, `KanbanBoard`, `KanbanColumn`, `KanbanCard`, `AddCardDialog`, and `globals.css`.
- **Success Criteria**:
  - [x] Opens immediately with realistic dummy data across 5 columns.
  - [x] Vibrant 3-color contrast palette applied in both Day (light) and Night (dark) modes using `color-scheme` and `light-dark()`.
  - [x] Inline column renaming supports keyboard (`Enter`/`Escape`) with IME-safe submission.
  - [x] Native `<dialog>` modal opens for adding a card with title, details, and responsible person.
  - [x] Cards can be dragged and dropped across columns (pointer + keyboard) and moved via accessible control, and deleted cleanly.
  - [x] Responsive layout works across desktop and mobile viewports with WCAG AA contrast and visible `:focus-visible` outlines.

### Phase 5: Extensive Playwright Integration Testing & Defect Resolution
- **Deliverables**: `tests/e2e/kanban.spec.ts` covering all user journeys and accessibility checks.
- **Success Criteria**:
  - [x] Verifies initial load with 5 columns and dummy cards.
  - [x] Verifies inline column renaming (including empty-value guard and keyboard cancel).
  - [x] Verifies adding a new card with title, details, and responsible person via modal dialog.
  - [x] Verifies deleting a card and updating column counts.
  - [x] Verifies drag-and-drop movement of cards between columns and within columns.
  - [x] Verifies Day/Night theme switching updates rendered scheme and computed styles.
  - [x] Verifies zero console errors, zero uncaught page errors, and responsive viewport behavior.
  - [x] All Playwright tests pass cleanly.

### Phase 6: Documentation, Final Build & Live Server Verification
- **Deliverables**: Concise `README.md` (root) and `frontend/README.md`, verified production build, and live running server.
- **Success Criteria**:
  - [x] Root `README.md` and `frontend/README.md` document setup, scripts, architecture, and guidelines concisely (no emojis).
  - [x] All unit tests, Playwright E2E tests, lint, and production build pass after final edits.
  - [x] `PROJECT_PLAN.md` checkboxes updated to reflect completed phases.
  - [x] Next.js server is running and verified reachable.

### Phase 7: UX Enhancements & Analytics Dashboard Expansion
- **Deliverables**: `DashboardView.tsx`, `BoardToolbar.tsx`, `CardDialog.tsx` (create + edit), `UndoSnackbar.tsx`, `analytics.ts`, and expanded unit + E2E tests.
- **Success Criteria**:
  - [x] Accessible `Board` / `Dashboard` tab switcher with arrow-key navigation and non-color selection indicator.
  - [x] Live Analytics Dashboard displaying KPI cards, `<progress>` stage breakdown, and contributor workload table with board cross-filtering.
  - [x] Search bar (`/` shortcut) and contributor filter chips with live filtered counts.
  - [x] Card editing inside native `<dialog>` and timed Undo snackbar for deleted cards.
  - [x] Header Quick Add and Reset Board controls.
  - [x] All unit tests, typecheck, lint, production build, and Playwright E2E tests pass after Phase 7 changes.

### Phase 8: Workspace Views, Standup Mode & Flow Insights
- **Deliverables**: `SwimlaneBoard.tsx`, `StandupBar.tsx`, `ShortcutsDialog.tsx`, `ConfirmResetDialog.tsx`, `useModalDialog.ts`, wired into `KanbanBoard.tsx`, `BoardToolbar.tsx`, `HeaderBar.tsx`, `DashboardView.tsx`.
- **Success Criteria**:
  - [x] Board toolbar switches between Columns and Swimlanes layouts and Comfortable and Compact density.
  - [x] Inline quick add creates a card with title and responsible person inside any column.
  - [x] Standup mode cycles speakers with a timer and highlights the speaker's cards without reducing text contrast.
  - [x] `?` key and header button open a keyboard shortcuts dialog.
  - [x] Reset Board asks for confirmation before discarding edits.
  - [x] Dashboard shows Flow Insights with actions that open or filter the board.
  - [x] All unit tests, typecheck, lint, production build, and Playwright E2E tests pass after Phase 8 changes.

### Phase 9: Glassmorphism Redesign, Accessibility & Workflow Polish
- **Deliverables**: Blue, white, and black glass design tokens in `globals.css`; `StageStrip.tsx`; undo history in `boardReducer.ts`; updates to `KanbanBoard.tsx`, `KanbanColumn.tsx`, `KanbanCard.tsx`, `HeaderBar.tsx`; expanded unit and E2E tests.
- **Success Criteria**:
  - [x] Glassmorphism surfaces in blue, white, and black with readable contrast in Day and Night modes; red reserved for destructive actions and warnings.
  - [x] Each stage has its own shade and icon; cards carry their stage color on the left edge.
  - [x] Theme can be Day, Night, or Match system.
  - [x] Drag announcements use card titles and positions; focus stays on the handle during keyboard drags.
  - [x] Skip link, labelled column regions, reduced-motion support, and larger touch targets on coarse pointers.
  - [x] Undo (`Ctrl+Z` and header button) covers moves, edits, renames, deletes, and resets; a drag is one step and a canceled drag reverts.
  - [x] Card handle shortcuts: `E` edit, `Delete` remove, `1`-`5` move to column.
  - [x] Collapsible columns, stage strip navigation, and column avatars that filter by person.
  - [x] Columns scroll horizontally with snap on mobile without page overflow.
  - [x] All unit tests, typecheck, lint, production build, and Playwright E2E tests pass after Phase 9 changes.

### Phase 10: Standard Stage and Status Colors
- **Deliverables**: Status palette tokens in `globals.css`, `theme.config.ts` tone styles, stage-driven badges in `KanbanCard.tsx` and `KanbanColumn.tsx`, `DashboardView.tsx` redesign, `stageMix` in `analytics.ts`.
- **Success Criteria**:
  - [x] Stages use standard colors: Backlog slate, Ready blue, In Progress amber, In Review violet, Done green.
  - [x] Person badges and the move control on each card follow the card's current stage color.
  - [x] Theme chrome stays blue, white, and black.
  - [x] Dashboard KPI tiles, insights, stage breakdown, and per-person stage mix use status colors with readable contrast in both modes.
  - [x] All unit tests, typecheck, lint, production build, and Playwright E2E tests pass after Phase 10 changes.

### Phase 11: Priority, Due Dates, and Deadline Tracking
- **Deliverables**: `priority` and `dueDate` card fields, `lib/dates.ts`, dialog inputs, card and column indicators, toolbar focus filters, Dashboard Deadlines panel and overdue insight, standup overdue count.
- **Success Criteria**:
  - [x] Cards carry a priority (High, Medium, Low) and an optional due date, set in the add and edit dialog; undo covers both.
  - [x] Each card shows its priority and due status (overdue, due today, due soon, later, finished) with icon, text, and status color.
  - [x] Columns show an overdue count; the standup bar shows the speaker's overdue count.
  - [x] Toolbar focus filters for Overdue, Due soon, and High priority, with live counts.
  - [x] Dashboard shows deadline counts, the next deadlines, and an overdue insight that filters the board.
  - [x] Dummy due dates are relative to today; the page renders per request so server and browser agree on the day.
  - [x] All unit tests, typecheck, lint, production build, and Playwright E2E tests pass after Phase 11 changes.

---

## 6. Timeline & Milestones

| Milestone | Phase | Target Focus |
| :--- | :--- | :--- |
| M1 | Phase 1 | Architecture & `PROJECT_PLAN.md` approved |
| M2 | Phase 2-3 | `frontend/` scaffolded, config/state implemented, unit tests passing |
| M3 | Phase 4 | Material Design UI, Day/Night theme, and DnD complete |
| M4 | Phase 5-6 | Playwright E2E green, docs complete, live server running |

---

## 7. Risks & Mitigations

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| Drag-and-drop flakiness in automated tests or React 19 hydration mismatches | Medium | Use `@dnd-kit` with pointer activation distance constraint, deterministic IDs in dummy data, and explicit `DragOverlay`; test both pointer drag and accessible move path in Playwright. |
| Contrast loss in Day or Night mode | High | Use Material 3 tonal surface pairs validated for WCAG AA (>= 4.5:1 text, >= 3:1 UI borders/icons) and `forced-colors` fallbacks. |
| Scope creep | Medium | Enforce strict adherence to `agents.md`: only the listed features, no persistence, no login, no archive, no card fields beyond those listed. |
| PowerShell script policy blocking `npm` | Low | Invoke `npm.cmd` and `npx.cmd` in Windows automation commands; document standard `npm` commands cleanly for users. |

---

## 8. Deployment Strategy

- **Build Artifact**: Static/Node Next.js production bundle built via `npm run build` inside `frontend/`.
- **Runtime**: Stateless client-rendered board initialized from `board.config.ts` (zero external DB, zero environment secrets required).
- **Hosting Options**: Ready for immediate deployment on Vercel, Node.js container (`npm run start`), or any Next.js-compatible enterprise platform.
- **Verification Gate**: CI/CD pipeline runs `npm run lint`, `npm run test:unit`, `npm run build`, and `npm run test:e2e` before release.
