# Kanban project

## Business requirements
- A Kanban-style project-management web app.
- One board only. Five fixed columns that can be renamed and collapsed.
- Each card has a title, details, a responsible person, a priority (High, Medium, Low), and an optional due date only.
- Due status on every card: overdue, due today, due soon (next 3 days), or the date; finished cards never show as overdue.
- Drag-and-drop to move cards between columns, plus keyboard and a move-to-column control.
- Add, edit, and delete cards. Undo for any change. No archive.
- Search and filter cards by text or responsible person, plus quick focus filters for overdue, due soon, and high priority.
- Views: Columns or per-person Swimlanes, Comfortable or Compact density, and a Dashboard with metrics, deadlines, and flow insights.
- Standup mode: step through each person with a timer and highlight their cards.
- Priority: a slick, professional, gorgeous UI. Open with dummy data.

## Technical details
- A Next.js app in a subdirectory called frontend.
- No persistence. No user login.
- Use popular libraries, as simple as possible.
- Professional and simple UI with modern style and features that are available in any other professional tool.

## Color scheme
- Glassmorphism style: frosted, translucent surfaces over a soft blue glow.
- Theme (header, surfaces, buttons, controls): blue, white, and black. Blue is the single accent.
- Everything else uses standard status colors: Backlog slate, Ready blue, In Progress amber, In Review violet, Done green.
- Person badges on cards and column headers follow the stage color of the work and change as it moves.
- Dashboard: green for success, amber for warning, blue for info.
- Red only for destructive actions, overdue work, and high priority.
- Due status: overdue red, due today amber, due soon blue, later neutral, finished green.
- Every stage, priority, and due status also has an icon and text; never rely on color alone.
- Day, Night, and Match system modes.

## Accessibility
- WCAG AA contrast in both modes, including on glass surfaces.
- Full keyboard support, visible focus, and screen reader announcements that use card titles.
- Respect reduced motion. Touch targets large enough on touch screens.

## Strategy
- Write a plan with success criteria for each phase, to be checked off.
- Scaffold, then rigorous unit testing, then execute the plan.
- Extensive integration testing with Playwright; fix defects.
- Only complete when the app is finished and tested, server running.

## Coding standards
- Latest, idiomatic library versions as of today.
- Keep it simple; never over-engineer; always simplify.
- No unnecessary defensive programming. No features beyond those listed here.
- Be concise. Short READMEs. IMPORTANT: no emojis, ever.
- Follow the latest and best practices in coding web app.
