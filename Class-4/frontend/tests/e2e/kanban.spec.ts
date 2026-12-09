import { expect, test, type Page } from "@playwright/test";

async function dragCardToColumn(
  page: Page,
  cardTestId: string,
  targetDropzoneTestId: string
) {
  const card = page.getByTestId(cardTestId);
  const target = page.getByTestId(targetDropzoneTestId);

  const cardBox = await card.boundingBox();
  const targetBox = await target.boundingBox();
  if (!cardBox || !targetBox) {
    throw new Error("Could not resolve bounding boxes for drag operation");
  }

  const startX = cardBox.x + cardBox.width / 2;
  const startY = cardBox.y + cardBox.height / 2;
  const endX = targetBox.x + targetBox.width / 2;
  const endY = targetBox.y + Math.min(targetBox.height / 2, 120);

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 12, startY + 12, { steps: 4 });
  await page.mouse.move(endX, endY, { steps: 16 });
  await page.mouse.up();
}

test.describe("Kanban Project E2E", () => {
  test("loads with five fixed columns, dummy data, and zero runtime errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1, name: "Sprint Delivery Board" })
    ).toBeVisible();

    const columns = page.locator('[data-testid^="column-"]');
    await expect(columns).toHaveCount(5);

    for (const expectedName of [
      "Backlog",
      "Ready",
      "In Progress",
      "In Review",
      "Done",
    ]) {
      await expect(
        page.getByRole("heading", { level: 2, name: expectedName })
      ).toBeVisible();
    }

    await expect(page.getByTestId("card-card-1")).toContainText(
      "Define telemetry schema"
    );
    await expect(page.getByTestId("card-card-1")).toContainText("Bilal Ahmed");
    await expect(page.getByTestId("count-col-backlog")).toHaveText("2");

    expect(errors).toEqual([]);
  });

  test("renames a column inline and guards empty or canceled edits", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByTestId("rename-btn-col-backlog").click();
    const input = page.getByTestId("rename-input-col-backlog");
    await expect(input).toBeFocused();

    await input.fill("Temporary Name");
    await input.press("Escape");
    await expect(
      page.getByRole("heading", { level: 2, name: "Backlog" })
    ).toBeVisible();

    await page.getByTestId("rename-btn-col-backlog").click();
    await page.getByTestId("rename-input-col-backlog").fill("   ");
    await page.getByTestId("rename-input-col-backlog").press("Enter");
    await expect(
      page.getByRole("heading", { level: 2, name: "Backlog" })
    ).toBeVisible();

    await page.getByTestId("rename-btn-col-backlog").click();
    await page.getByTestId("rename-input-col-backlog").fill("Triage Queue");
    await page.getByTestId("rename-input-col-backlog").press("Enter");
    await expect(
      page.getByRole("heading", { level: 2, name: "Triage Queue" })
    ).toBeVisible();
  });

  test("creates, edits, deletes, and undoes deletion of cards", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByTestId("add-card-col-done").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: "Add card" }).click();
    await expect(dialog.getByText("Please enter a card title.")).toBeVisible();

    await dialog.getByLabel(/Title/i).fill("Verify WCAG contrast");
    await dialog
      .getByLabel(/Details/i)
      .fill("Check Day and Night mode contrast ratios across cards.");
    await dialog.getByLabel(/Responsible person/i).fill("Nadia Hussain");
    await dialog.getByRole("button", { name: "Add card" }).click();

    await expect(dialog).toBeHidden();

    const doneCol = page.getByTestId("column-col-done");
    await expect(doneCol).toContainText("Verify WCAG contrast");
    await expect(doneCol).toContainText("Nadia Hussain");
    await expect(page.getByTestId("count-col-done")).toHaveText("2");

    // Edit an existing card
    await page.getByTestId("edit-card-card-8").click();
    await expect(dialog).toBeVisible();
    await dialog.getByLabel(/Title/i).fill("Ship updated token palette");
    await dialog.getByRole("button", { name: "Save changes" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId("card-card-8")).toContainText(
      "Ship updated token palette"
    );

    // Delete and undo via snackbar
    await page.getByTestId("delete-card-card-8").click();
    await expect(page.getByTestId("card-card-8")).toHaveCount(0);
    await expect(page.getByTestId("count-col-done")).toHaveText("1");
    await expect(page.getByTestId("undo-snackbar")).toBeVisible();

    await page.getByTestId("undo-delete-btn").click();
    await expect(page.getByTestId("card-card-8")).toBeVisible();
    await expect(page.getByTestId("count-col-done")).toHaveText("2");
  });

  test("moves cards between columns via pointer drag-and-drop and accessible selector", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByTestId("column-col-backlog").getByTestId("card-card-1")
    ).toBeVisible();

    await dragCardToColumn(page, "card-card-1", "dropzone-col-done");

    await expect(
      page.getByTestId("column-col-done").getByTestId("card-card-1")
    ).toBeVisible();
    await expect(page.getByTestId("count-col-backlog")).toHaveText("1");
    await expect(page.getByTestId("count-col-done")).toHaveText("2");

    const moveSelect = page.getByLabel("Move Build billing summary view to column");
    await moveSelect.selectOption("col-review");

    await expect(
      page.getByTestId("column-col-review").getByTestId("card-card-3")
    ).toBeVisible();
    await expect(page.getByTestId("count-col-todo")).toHaveText("1");
    await expect(page.getByTestId("count-col-review")).toHaveText("2");
  });

  test("filters cards by search query, keyboard shortcut, and assignee pills", async ({
    page,
  }) => {
    await page.goto("/");

    // Press '/' shortcut once client listeners are mounted to focus search
    const searchInput = page.getByTestId("board-search-input");
    await expect(async () => {
      await page.keyboard.press("/");
      await expect(searchInput).toBeFocused({ timeout: 300 });
    }).toPass();

    await searchInput.fill("telemetry");
    await expect(page.getByTestId("filter-summary")).toHaveText(
      "Showing 1 of 8 tasks"
    );
    await expect(page.getByTestId("count-col-backlog")).toHaveText("1/2");
    await expect(page.getByTestId("card-card-1")).toBeVisible();
    await expect(page.getByTestId("card-card-2")).toHaveCount(0);

    await page.getByTestId("clear-filters-btn").click();
    await expect(page.getByTestId("filter-summary")).toHaveText(
      "8 tasks across 5 stages"
    );

    await page.getByTestId("filter-assignee-Amina Tariq").click();
    await expect(page.getByTestId("filter-summary")).toHaveText(
      "Showing 2 of 8 tasks"
    );
    await expect(page.getByTestId("card-card-5")).toBeVisible();
    await expect(page.getByTestId("card-card-8")).toBeVisible();
  });

  test("navigates to Dashboard view, inspects live metrics, and cross-filters to Board", async ({
    page,
  }) => {
    await page.goto("/");

    const boardTab = page.getByTestId("tab-board");
    const dashboardTab = page.getByTestId("tab-dashboard");

    // Keyboard tab navigation (selection follows focus)
    await boardTab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(dashboardTab).toBeFocused();
    await expect(dashboardTab).toHaveAttribute("aria-selected", "true");

    await expect(page.getByTestId("dashboard-view")).toBeVisible();
    await expect(page.getByTestId("metric-total-tasks")).toHaveText("8");
    await expect(page.getByTestId("metric-completion-rate")).toHaveText("13%");
    await expect(page.getByTestId("metric-active-stage")).toHaveText("2");
    await expect(page.getByTestId("metric-contributors")).toHaveText("5");

    // Click contributor action to jump back to Board filtered by that contributor
    await page.getByTestId("dashboard-filter-Bilal Ahmed").click();
    await expect(boardTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("filter-summary")).toHaveText(
      "Showing 2 of 8 tasks"
    );
    await expect(page.getByTestId("card-card-1")).toBeVisible();
    await expect(page.getByTestId("card-card-6")).toBeVisible();
  });

  test("supports quick-add, board reset, Day/Night/System theme, and reload reset", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");

    // Quick add via header button
    await page.getByTestId("quick-add-btn").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByLabel(/Title/i).fill("Prepare sprint demo");
    await dialog.getByLabel(/Responsible person/i).fill("David Kim");
    await dialog.getByRole("button", { name: "Add card" }).click();
    await expect(page.getByTestId("count-col-backlog")).toHaveText("3");

    // Reset asks for confirmation; cancel keeps edits, confirm restores dummy board
    await page.getByTestId("reset-board-btn").click();
    const confirmDialog = page.getByTestId("confirm-reset-dialog");
    await expect(confirmDialog).toBeVisible();
    await expect(page.getByTestId("cancel-reset-btn")).toBeFocused();
    await page.getByTestId("cancel-reset-btn").click();
    await expect(confirmDialog).toBeHidden();
    await expect(page.getByTestId("count-col-backlog")).toHaveText("3");

    await page.getByTestId("reset-board-btn").click();
    await page.getByTestId("confirm-reset-btn").click();
    await expect(confirmDialog).toBeHidden();
    await expect(page.getByTestId("count-col-backlog")).toHaveText("2");

    // Theme switching
    const body = page.locator("body");
    const dayBg = await body.evaluate(
      (el) => getComputedStyle(el).backgroundColor
    );

    const meta = page.locator('meta[name="color-scheme"]');
    await expect(page.getByTestId("theme-system")).toHaveAttribute("aria-pressed", "true");

    await page.getByTestId("theme-dark").click();
    await expect(page.getByTestId("theme-dark")).toHaveAttribute("aria-pressed", "true");
    await expect(meta).toHaveAttribute("content", "dark");
    const nightBg = await body.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(nightBg).not.toBe(dayBg);

    await page.getByTestId("theme-light").click();
    await expect(meta).toHaveAttribute("content", "light");
    await page.getByTestId("theme-system").click();
    await expect(meta).toHaveAttribute("content", "light dark");

    // Reload resets ephemeral state
    await page.getByTestId("delete-card-card-1").click();
    await expect(page.getByTestId("card-card-1")).toHaveCount(0);
    await page.reload();
    await expect(page.getByTestId("card-card-1")).toBeVisible();
  });

  test("renders responsively on mobile without horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const hasOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(hasOverflow).toBe(false);
    await expect(page.locator('[data-testid^="column-"]')).toHaveCount(5);

    await page.getByTestId("tab-dashboard").click();
    await expect(page.getByTestId("dashboard-view")).toBeVisible();
    const dashboardOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(dashboardOverflow).toBe(false);
  });

  test("adds a card inline with title and responsible person", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByTestId("quick-inline-btn-col-todo").click();
    const input = page.getByTestId("inline-add-input-col-todo");
    await expect(input).toBeFocused();

    await page.getByTestId("inline-add-submit-col-todo").click();
    await expect(page.getByTestId("count-col-todo")).toHaveText("2");

    await input.fill("Write release checklist");
    await page
      .getByTestId("inline-add-assignee-col-todo")
      .selectOption("Elena Vance");
    await page.getByTestId("inline-add-submit-col-todo").click();

    const readyCol = page.getByTestId("column-col-todo");
    await expect(page.getByTestId("count-col-todo")).toHaveText("3");
    await expect(readyCol).toContainText("Write release checklist");
    await expect(readyCol).toContainText("Elena Vance");
    await expect(page.getByTestId("inline-add-form-col-todo")).toHaveCount(0);
  });

  test("switches between Columns and Swimlanes layouts and density modes", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByTestId("density-compact").click();
    await expect(page.getByTestId("density-compact")).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await expect(page.getByTestId("card-card-1")).toHaveAttribute(
      "data-density",
      "compact"
    );

    await page.getByTestId("layout-swimlanes").click();
    await expect(page.getByTestId("swimlane-board")).toBeVisible();
    await expect(page.getByTestId("kanban-board")).toHaveCount(0);

    const aminaLane = page.getByTestId("swimlane-Amina Tariq");
    await expect(aminaLane.getByTestId("card-card-5")).toBeVisible();
    await expect(aminaLane.getByTestId("card-card-8")).toBeVisible();
    await expect(aminaLane).toContainText("2 tasks");

    // Add task from a swimlane pre-fills the responsible person
    await page
      .getByTestId("swimlane-Clara Chen")
      .getByRole("button", { name: "Add task" })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByLabel(/Responsible person/i)).toHaveValue(
      "Clara Chen"
    );
    await dialog.getByLabel(/Title/i).fill("Polish empty states");
    await dialog.getByRole("button", { name: "Add card" }).click();
    await expect(page.getByTestId("swimlane-Clara Chen")).toContainText(
      "3 tasks"
    );

    // Filters apply to swimlanes too
    await page.getByTestId("board-search-input").fill("nothing matches this");
    await expect(page.getByTestId("swimlane-empty")).toBeVisible();
    await page.getByTestId("clear-filters-btn").click();

    await page.getByTestId("layout-columns").click();
    await expect(page.locator('[data-testid^="column-"]')).toHaveCount(5);
  });

  test("runs standup mode with speaker spotlight and timer", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByTestId("standup-toggle").click();
    await expect(page.getByTestId("standup-bar")).toBeVisible();
    await expect(page.getByTestId("standup-speaker-name")).toContainText(
      "Amina Tariq"
    );
    await expect(page.getByTestId("card-card-5")).toHaveAttribute(
      "data-spotlight",
      "active"
    );
    await expect(page.getByTestId("card-card-1")).toHaveAttribute(
      "data-spotlight",
      "dimmed"
    );

    await page.getByTestId("standup-next").click();
    await expect(page.getByTestId("standup-speaker-name")).toContainText(
      "Bilal Ahmed"
    );
    await expect(page.getByTestId("card-card-1")).toHaveAttribute(
      "data-spotlight",
      "active"
    );

    await page.getByTestId("standup-prev").click();
    await page.getByTestId("standup-prev").click();
    await expect(page.getByTestId("standup-speaker-name")).toContainText(
      "Elena Vance"
    );

    const timer = page.getByTestId("standup-timer");
    await expect(timer).toHaveText("02:00");
    await page.getByRole("button", { name: "Start standup timer" }).click();
    await expect(timer).not.toHaveText("02:00", { timeout: 3000 });
    await page.getByRole("button", { name: "Reset standup timer" }).click();
    await expect(timer).toHaveText("02:00");

    await page.getByTestId("standup-exit").click();
    await expect(page.getByTestId("standup-bar")).toHaveCount(0);
    await expect(page.getByTestId("card-card-1")).toHaveAttribute(
      "data-spotlight",
      "none"
    );
  });

  test("opens the keyboard shortcuts guide via ? key and header button", async ({
    page,
  }) => {
    await page.goto("/");

    const dialog = page.getByTestId("shortcuts-dialog");
    await expect(async () => {
      await page.keyboard.press("?");
      await expect(dialog).toBeVisible({ timeout: 300 });
    }).toPass();
    await expect(page.getByTestId("close-shortcuts-btn")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.getByTestId("shortcuts-btn").click();
    await expect(dialog).toBeVisible();
    await page.getByTestId("close-shortcuts-btn").click();
    await expect(dialog).toBeHidden();
  });

  test("shows flow insights on the Dashboard that react to board changes", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByTestId("tab-dashboard").click();
    await expect(page.getByTestId("insight-overdue")).toContainText("2 tasks are overdue");

    await page.getByTestId("tab-board").click();
    await page
      .getByLabel("Move Define telemetry schema to column")
      .selectOption("col-progress");

    await page.getByTestId("tab-dashboard").click();
    const wip = page.getByTestId("insight-wip-overload");
    await expect(wip).toContainText("High WIP in In Progress");
    await wip.getByRole("button", { name: "Inspect board" }).click();
    await expect(page.getByTestId("tab-board")).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });

  test("shows priority and due status, focuses on deadlines, and reports them on the Dashboard", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByTestId("priority-card-5")).toContainText("High");
    await expect(page.getByTestId("due-card-5")).toContainText("2 days overdue");
    await expect(page.getByTestId("card-card-5")).toHaveAttribute("data-due", "overdue");
    await expect(page.getByTestId("due-card-6")).toContainText("Due today");
    await expect(page.getByTestId("due-card-3")).toContainText("Due in 2 days");
    await expect(page.getByTestId("due-card-2")).toHaveCount(0);
    await expect(page.getByTestId("card-card-8")).toHaveAttribute("data-due", "done");
    await expect(page.getByTestId("overdue-count-col-progress")).toContainText("1");
    await expect(page.getByTestId("overdue-count-col-review")).toContainText("1");
    await expect(page.getByTestId("overdue-count-col-done")).toHaveCount(0);

    const summary = page.getByTestId("filter-summary");
    await page.getByTestId("focus-overdue").click();
    await expect(page.getByTestId("focus-overdue")).toHaveAttribute("aria-pressed", "true");
    await expect(summary).toHaveText("Showing 2 of 8 tasks");
    await expect(page.getByTestId("card-card-7")).toBeVisible();
    await expect(page.getByTestId("card-card-3")).toHaveCount(0);

    await page.getByTestId("focus-soon").click();
    await expect(summary).toHaveText("Showing 2 of 8 tasks");
    await expect(page.getByTestId("card-card-6")).toBeVisible();

    await page.getByTestId("focus-high").click();
    await expect(summary).toHaveText("Showing 3 of 8 tasks");
    await page.getByTestId("clear-filters-btn").click();
    await expect(page.getByTestId("focus-high")).toHaveAttribute("aria-pressed", "false");

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const pad = (n: number) => String(n).padStart(2, "0");
    const yesterdayIso = `${yesterday.getFullYear()}-${pad(yesterday.getMonth() + 1)}-${pad(yesterday.getDate())}`;

    await page.getByTestId("edit-card-card-4").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("radio", { name: "Medium" })).toBeChecked();
    await dialog.locator("label", { hasText: "High" }).click();
    await expect(dialog.getByRole("radio", { name: "High" })).toBeChecked();
    await dialog.getByLabel("Due date").fill(yesterdayIso);
    await dialog.getByRole("button", { name: "Save changes" }).click();

    await expect(page.getByTestId("priority-card-4")).toContainText("High");
    await expect(page.getByTestId("due-card-4")).toContainText("1 day overdue");
    await expect(page.getByTestId("overdue-count-col-todo")).toContainText("1");

    await page.getByTestId("tab-dashboard").click();
    await expect(page.getByTestId("deadline-overdue")).toHaveText("3");
    await expect(page.getByTestId("deadline-today")).toHaveText("1");
    await expect(page.getByTestId("upcoming-list").getByRole("listitem").first()).toContainText(
      "Optimize image pipeline"
    );
    const overdueInsight = page.getByTestId("insight-overdue");
    await expect(overdueInsight).toContainText("3 tasks are overdue");
    await overdueInsight.getByRole("button", { name: "Show overdue" }).click();

    await expect(page.getByTestId("tab-board")).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("focus-overdue")).toHaveAttribute("aria-pressed", "true");
    await expect(summary).toHaveText("Showing 3 of 8 tasks");
  });

  test("undoes moves, renames, and resets with the header button and Ctrl+Z", async ({
    page,
  }) => {
    await page.goto("/");
    const undo = page.getByTestId("undo-btn");
    await expect(undo).toBeDisabled();

    await dragCardToColumn(page, "card-card-1", "dropzone-col-done");
    await expect(page.getByTestId("column-col-done").getByTestId("card-card-1")).toBeVisible();
    await undo.click();
    await expect(page.getByTestId("column-col-backlog").getByTestId("card-card-1")).toBeVisible();
    await expect(undo).toBeDisabled();

    await page.getByTestId("rename-btn-col-todo").click();
    await page.getByTestId("rename-input-col-todo").fill("Up Next");
    await page.getByTestId("rename-input-col-todo").press("Enter");
    await expect(page.getByRole("heading", { level: 2, name: "Up Next" })).toBeVisible();

    await page.getByTestId("reset-board-btn").click();
    await page.getByTestId("confirm-reset-btn").click();
    await expect(page.getByRole("heading", { level: 2, name: "Ready" })).toBeVisible();

    await page.locator("body").click({ position: { x: 5, y: 5 } });
    await page.keyboard.press("Control+z");
    await expect(page.getByRole("heading", { level: 2, name: "Up Next" })).toBeVisible();
    await page.keyboard.press("Control+z");
    await expect(page.getByRole("heading", { level: 2, name: "Ready" })).toBeVisible();
  });

  test("operates cards from the keyboard with shortcuts and spoken drag feedback", async ({
    page,
  }) => {
    await page.goto("/");

    const grip = page.getByTestId("grip-card-1");
    await grip.focus();
    await page.keyboard.press("5");
    await expect(page.getByTestId("column-col-done").getByTestId("card-card-1")).toBeVisible();
    await expect(page.getByTestId("grip-card-1")).toBeFocused();

    await page.keyboard.press("e");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByLabel(/Title/i)).toHaveValue("Define telemetry schema");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // Keyboard drag announces card titles, not internal ids
    await page.getByTestId("grip-card-3").focus();
    await page.keyboard.press("Space");
    const liveRegions = page.locator('[id^="DndLiveRegion"]');
    await expect(liveRegions).toContainText("Build billing summary view is over Ready");
    await expect(liveRegions).not.toContainText("card-3");
    // dnd-kit attaches its key listener a tick after pick-up; retry the cancel key
    await expect(async () => {
      await page.keyboard.press("Escape");
      await expect(liveRegions).toContainText("Move canceled", { timeout: 300 });
    }).toPass();
    await expect(page.getByTestId("column-col-todo").getByTestId("card-card-3")).toBeVisible();

    await page.getByTestId("grip-card-3").focus();
    await page.keyboard.press("Delete");
    await expect(page.getByTestId("card-card-3")).toHaveCount(0);
    await expect(page.getByTestId("undo-snackbar")).toBeVisible();
  });

  test("collapses columns, jumps via the stage strip, and filters from column avatars", async ({
    page,
  }) => {
    await page.goto("/");

    const strip = page.getByTestId("stage-strip");
    await expect(strip).toBeVisible();
    await expect(page.getByTestId("stage-segment-col-backlog")).toHaveAttribute(
      "aria-label",
      "Backlog: 2 tasks, 25%. Jump to column"
    );
    await page.getByTestId("stage-segment-col-review").click();
    await expect(page.getByTestId("column-col-review")).toBeFocused();

    const collapse = page.getByTestId("collapse-btn-col-backlog");
    await collapse.click();
    await expect(collapse).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByTestId("card-card-1")).toBeHidden();
    await expect(page.getByTestId("count-col-backlog")).toHaveText("2");
    await collapse.click();
    await expect(page.getByTestId("card-card-1")).toBeVisible();

    await page
      .getByTestId("column-col-progress")
      .getByRole("button", { name: "Filter board to Amina Tariq" })
      .click();
    await expect(page.getByTestId("filter-summary")).toHaveText("Showing 2 of 8 tasks");
    await expect(page.getByTestId("filter-assignee-Amina Tariq")).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });

  test("offers a skip link and scrolls columns horizontally on mobile", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to board" });
    await expect(skip).toBeFocused();
    await skip.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();

    const board = page.getByTestId("kanban-board");
    const scrolls = await board.evaluate((el) => el.scrollWidth > el.clientWidth);
    expect(scrolls).toBe(true);

    await page.getByTestId("stage-segment-col-done").click();
    await expect(page.getByTestId("column-col-done")).toBeInViewport();
  });
});
