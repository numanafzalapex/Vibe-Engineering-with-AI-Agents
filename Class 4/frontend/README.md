# Kanban Frontend

Next.js 16 (App Router) implementation of the Kanban Project MVP.

## Features

- Single board pre-loaded with dummy data across five fixed, inline-renamable columns.
- Task cards displaying title, details, and responsible person.
- Pointer and keyboard drag-and-drop (`@dnd-kit`) plus an accessible column selector.
- Add card workflow using a native modal `<dialog>` and one-click card deletion.
- Material-inspired three-color contrast palette (`Cobalt`, `Teal`, `Coral`) with Day and Night modes.

## Folder Structure

```text
frontend/
├── src/
│   ├── app/
│   │   ├── globals.css       Design tokens, light-dark() theme rules, dialog styles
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
│   │   ├── initials.ts       Assignee initials and deterministic tone helpers
│   │   └── theme.ts          System theme detection and meta sync
│   └── components/
│       ├── HeaderBar.tsx     Top bar with task count and Day/Night toggle
│       ├── KanbanBoard.tsx   DndContext board orchestration and live announcements
│       ├── KanbanColumn.tsx  Droppable column with IME-safe inline renaming
│       ├── KanbanCard.tsx    Draggable Material card with assignee and delete
│       └── AddCardDialog.tsx Accessible native <dialog> form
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
