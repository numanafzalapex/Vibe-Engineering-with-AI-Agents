# Kanban Frontend

Next.js 16 (App Router) implementation of the Kanban Project workspace and Analytics Dashboard.

## Features

- Five fixed, inline-renamable columns loaded with sample data.
- Task cards with title, details, and responsible person.
- Pointer and keyboard drag-and-drop (`@dnd-kit`) plus an accessible column selector.
- Unified native `<dialog>` modal for adding and editing cards.
- One-click delete with timed, focus-safe Undo snackbar notification.
- Semantic `<search>` bar (`/` shortcut) and contributor filter chips.
- Live **Dashboard** view with KPI tiles, native `<progress>` stage distribution, and contributor workload table.
- Material-inspired three-color contrast palette (`Cobalt`, `Teal`, `Coral`) with Day and Night modes.

## Folder Structure

```text
frontend/
├── src/
│   ├── app/
│   │   ├── globals.css       Design tokens, light-dark() theme rules, tabs & progress styles
│   │   ├── layout.tsx        Fonts, metadata, and color-scheme viewport setup
│   │   └── page.tsx          Entry page
│   ├── config/
│   │   ├── board.config.ts   Five fixed columns, team list, and dummy cards
│   │   └── theme.config.ts   Theme labels and tone style mappings
│   ├── types/
│   │   └── kanban.ts         Domain interfaces
│   ├── state/
│   │   └── boardReducer.ts   Pure immutable board state reducer
│   ├── lib/
│   │   ├── analytics.ts      Live dashboard metrics and card filtering helpers
│   │   ├── initials.ts       Assignee initials and deterministic tone helpers
│   │   └── theme.ts          System theme detection and meta sync
│   └── components/
│       ├── HeaderBar.tsx     Top bar with Board/Dashboard tabs, quick add, reset, theme toggle
│       ├── BoardToolbar.tsx  Search bar and assignee filter chips
│       ├── DashboardView.tsx Live KPI cards, stage breakdown, and workload table
│       ├── KanbanBoard.tsx   DndContext orchestration, filtering, and live announcements
│       ├── KanbanColumn.tsx  Droppable column with IME-safe inline renaming
│       ├── KanbanCard.tsx    Draggable Material card with edit, move, and delete controls
│       ├── CardDialog.tsx    Accessible native <dialog> form for creating and editing cards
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
