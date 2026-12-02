# Kanban Project MVP

A Material-inspired, five-column Kanban project-management web application built with Next.js, React, TypeScript, and `@dnd-kit`.

## Repository Structure

```text
Class 4/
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

- Keep state ephemeral (no persistence or login).
- Keep the board fixed at five renamable columns.
- Cards contain only title, details, and responsible person.
- Follow configuration-driven defaults in `frontend/src/config/`.
- Maintain WCAG AA contrast across Day and Night modes.
- Do not add emojis anywhere in code, UI, or documentation.
