import { describe, expect, it } from "vitest";
import { getAssigneeTone, getInitials } from "@/lib/initials";

describe("initials helpers", () => {
  it("extracts two uppercase initials for multi-word names", () => {
    expect(getInitials("Amina Tariq")).toBe("AT");
    expect(getInitials("  clara   jane  chen ")).toBe("CC");
  });

  it("handles single-word and empty names gracefully", () => {
    expect(getInitials("Bilal")).toBe("BI");
    expect(getInitials("A")).toBe("A");
    expect(getInitials("   ")).toBe("?");
  });

  it("returns deterministic contrast tones for assignees", () => {
    const first = getAssigneeTone("Amina Tariq");
    const second = getAssigneeTone("  amina tariq ");
    expect(first).toBe(second);
    expect(["blue", "sky", "navy", "ink", "slate"]).toContain(first);
  });
});
