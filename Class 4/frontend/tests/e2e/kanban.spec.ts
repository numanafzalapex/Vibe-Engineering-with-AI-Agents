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
  // Exceed dnd-kit PointerSensor 6px activation distance
  await page.mouse.move(startX + 12, startY + 12, { steps: 4 });
  await page.mouse.move(endX, endY, { steps: 16 });
  await page.mouse.up();
}

test.describe("Kanban Project MVP E2E", () => {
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

    // Escape cancels without changing title
    await input.fill("Temporary Name");
    await input.press("Escape");
    await expect(
      page.getByRole("heading", { level: 2, name: "Backlog" })
    ).toBeVisible();

    // Blank value reverts
    await page.getByTestId("rename-btn-col-backlog").click();
    await page.getByTestId("rename-input-col-backlog").fill("   ");
    await page.getByTestId("rename-input-col-backlog").press("Enter");
    await expect(
      page.getByRole("heading", { level: 2, name: "Backlog" })
    ).toBeVisible();

    // Valid rename commits
    await page.getByTestId("rename-btn-col-backlog").click();
    await page.getByTestId("rename-input-col-backlog").fill("Triage Queue");
    await page.getByTestId("rename-input-col-backlog").press("Enter");
    await expect(
      page.getByRole("heading", { level: 2, name: "Triage Queue" })
    ).toBeVisible();
  });

  test("validates and adds a new card via native modal dialog and supports deletion", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByTestId("add-card-col-done").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    // Empty submission shows validation feedback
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

    // Dismissing dialog with Escape creates nothing
    await page.getByTestId("add-card-col-done").click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId("count-col-done")).toHaveText("2");

    // Delete an existing card
    await page.getByTestId("delete-card-card-8").click();
    await expect(page.getByTestId("card-card-8")).toHaveCount(0);
    await expect(page.getByTestId("count-col-done")).toHaveText("1");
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

    // Move another card via the accessible column selector
    const moveSelect = page.getByLabel("Move Build billing summary view to column");
    await moveSelect.selectOption("col-review");

    await expect(
      page.getByTestId("column-col-review").getByTestId("card-card-3")
    ).toBeVisible();
    await expect(page.getByTestId("count-col-todo")).toHaveText("1");
    await expect(page.getByTestId("count-col-review")).toHaveText("2");
  });

  test("switches cleanly between Day and Night modes and resets state on reload", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");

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

    // Confirm no persistence: deleting a card does not survive reload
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
  });
});
