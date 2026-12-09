import { describe, expect, it } from "vitest";
import { addDays, daysBetween, getDueInfo, toISODate } from "@/lib/dates";

const TODAY = "2026-12-09";

describe("due date helpers", () => {
  it("formats local dates and shifts across month and year ends", () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(daysBetween(TODAY, "2026-12-07")).toBe(-2);
  });

  it("labels overdue, today, soon, later, and done due dates", () => {
    const label = (offset: number, done = false) =>
      getDueInfo(addDays(TODAY, offset), TODAY, done);

    expect(getDueInfo("", TODAY, false)).toBeNull();
    expect(label(-1)).toMatchObject({ status: "overdue", label: "1 day overdue" });
    expect(label(-3)).toMatchObject({ status: "overdue", label: "3 days overdue" });
    expect(label(0)).toMatchObject({ status: "today", label: "Due today" });
    expect(label(1)).toMatchObject({ status: "soon", label: "Due tomorrow" });
    expect(label(3)).toMatchObject({ status: "soon", label: "Due in 3 days" });
    expect(label(4)).toMatchObject({ status: "later", label: "Due Dec 13" });
    expect(label(30)).toMatchObject({ status: "later", label: "Due Jan 8, 2027" });
    expect(label(-5, true)).toMatchObject({ status: "done", label: "Dec 4" });
    expect(label(0)?.fullDate).toBe("Wednesday, December 9, 2026");
  });
});
