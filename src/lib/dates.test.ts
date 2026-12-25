import { describe, expect, it } from "vitest";
import { addDays, dayKey } from "./dates";

describe("datas", () => {
  it("usa o dia local, não o UTC", () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
  it("soma e subtrai dias atravessando mês e ano", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});
