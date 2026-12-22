# Kanban Frontend

Next.js 16 (App Router) implementation of the Kanban Project workspace and Analytics Dashboard.

## Features

- Five fixed, inline-renamable columns loaded with sample data.
- Task cards with title, details, responsible person, priority, and an optional due date.
- Due status on each card (overdue, due today, due soon, or date), overdue counts per column, and focus filters for Overdue, Due soon, and High priority.
- Pointer and keyboard drag-and-drop (`@dnd-kit`) with spoken, title-based announcements, plus an accessible column selector.
- Undo history (`Ctrl+Z` or header button) for moves, edits, renames, deletes, and resets.
- Card shortcuts on the focused drag handle: `E` edit, `Delete` remove, `1`-`5` move.
- Collapsible columns, a stage strip that jumps to each column, and per-column avatars that filter by person.
- Unified native `<dialog>` modal for adding and editing cards.
- One-click delete with timed, focus-safe Undo snackbar notification.
- Semantic `<search>` bar (`/` shortcut) and contributor filter chips.
- Live **Dashboard** view with KPI tiles, a Deadlines panel, native `<progress>` stage distribution, contributor workload table, and Flow Insights (overdue work, WIP, review queue, workload balance).
- Columns or per-person Swimlanes layout, Comfortable or Compact density, and inline quick add.
- Standup mode: steps through each person with a timer and highlights their cards.
- Keyboard shortcuts guide (`?`) and a confirmation step before resetting the board.
- Glassmorphism theme in blue, white, and black (frosted surfaces over a blue glow) with Day, Night, or System modes.
- Standard stage colors (slate, blue, amber, violet, green) with icons; person badges take the color of their card's stage.
- Dashboard in status colors: KPI tiles, stage breakdown, and a per-person stage mix bar.
- Accessibility: skip link, labelled column regions, reduced-motion support, larger touch targets, and horizontally scrolling columns on mobile.

## Folder Structure

```text
frontend/
├── src/
│   ├── app/
│   │   ├── globals.css       Design tokens, light-dark() theme rules, tabs & progress styles
│   │   ├── layout.tsx        Fonts, metadata, and color-scheme viewport setup
│   │   └── page.tsx          Entry page, rendered per request with today's date
│   ├── config/
│   │   ├── board.config.ts   Five fixed columns, team list, and dummy cards with relative due dates
│   │   └── theme.config.ts   Theme options, stage, priority, and due status colors and icons
│   ├── types/
│   │   └── kanban.ts         Domain interfaces
│   ├── state/
│   │   └── boardReducer.ts   Pure immutable board reducer and undo history reducer
│   ├── lib/
│   │   ├── analytics.ts      Dashboard metrics, deadlines, insights, and card filtering
│   │   ├── dates.ts          Due date math and labels
│   │   ├── initials.ts       Assignee initials
│   │   ├── useModalDialog.ts Shared native <dialog> open/close and light-dismiss hook
│   │   └── theme.ts          System theme detection and meta sync
│   └── components/
│       ├── HeaderBar.tsx     Top bar with Board/Dashboard tabs, quick add, reset, shortcuts, theme toggle
│       ├── BoardToolbar.tsx  Search, assignee chips, layout, density, and standup controls
│       ├── StageStrip.tsx    Proportional stage overview that jumps to columns
│       ├── SwimlaneBoard.tsx Per-person rows across the five columns
│       ├── StandupBar.tsx    Standup speaker stepper and timer
│       ├── DashboardView.tsx Live KPI cards, stage breakdown, and workload table
│       ├── KanbanBoard.tsx   DndContext orchestration, filtering, and live announcements
│       ├── KanbanColumn.tsx  Droppable column with IME-safe inline renaming
│       ├── KanbanCard.tsx    Draggable Material card with edit, move, and delete controls
│       ├── CardDialog.tsx    Accessible native <dialog> form for creating and editing cards
│       ├── ShortcutsDialog.tsx    Keyboard shortcuts guide
│       ├── ConfirmResetDialog.tsx Reset confirmation
│       └── UndoSnackbar.tsx  Timed undo-delete status banner
└── tests/
    ├── unit/                 Vitest unit suites
    └── e2e/                  Playwright browser integration suite
```

## Setup & Scripts

```bash
npm install
npx playwright install chromium
npm run dev
```

| Script | Purpose |
| :--- | :--- |
| `npm run dev` | Start development server on port 3000 |
| `npm run build` | Build production bundle |
| `npm run start` | Serve production bundle |
| `npm run typecheck` | Check TypeScript types |
| `npm run lint` | Run ESLint |
| `npm run test:unit` | Run Vitest unit tests |
| `npm run test:e2e` | Run Playwright E2E tests |
