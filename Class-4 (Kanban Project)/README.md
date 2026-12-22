# Kanban Project

A Material-inspired, five-column Kanban project-management web application with a live Analytics Dashboard, search and contributor filtering, inline card editing, and undo-delete notifications.

## Repository Structure

```text
Class-4/
├── agents.md          Primary business, UI, and engineering specification
├── PROJECT_PLAN.md    Phased plan, architecture decisions, and success criteria
├── README.md          Workspace overview and quickstart
└── frontend/          Next.js App Router application
```

## Quickstart

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

## Verification Commands

Run inside `frontend/`:

- `npm run test:unit` - Run Vitest unit tests
- `npm run test:e2e` - Run Playwright Chromium integration tests
- `npm run typecheck` - Run TypeScript strict type checking
- `npm run lint` - Run ESLint
- `npm run build` - Build the production Next.js bundle

## Engineering Guidelines

- Keep board state ephemeral (no persistence or login).
- Keep the board fixed at five renamable columns.
- Cards contain title, details, and responsible person.
- Follow configuration-driven defaults in `frontend/src/config/`.
- Maintain WCAG AA contrast across Day and Night modes.
- Do not add emojis anywhere in code, UI, or documentation.
