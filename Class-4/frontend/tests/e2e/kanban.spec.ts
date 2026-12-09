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

  test("supports quick-add, board reset, Day/Night mode toggle, and reload reset", async ({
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

    // Reset button restores initial dummy board
    await page.getByTestId("reset-board-btn").click();
    await expect(page.getByTestId("count-col-backlog")).toHaveText("2");

    // Theme switching
    const body = page.locator("body");
    const dayBg = await body.evaluate(
      (el) => getComputedStyle(el).backgroundColor
    );

    const toggle = page.getByTestId("theme-toggle");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
      "content",
      "dark"
    );

    const nightBg = await body.evaluate(
      (el) => getComputedStyle(el).backgroundColor
    );
    expect(nightBg).not.toBe(dayBg);

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
      "content",
      "light"
    );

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
});
