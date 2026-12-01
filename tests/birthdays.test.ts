import { describe, expect, it } from "vitest";
import { ageOn, birthdayFromTitle, isBirthday } from "@/lib/birthdays";

describe("birthdays", () => {
  it("matches month and day in any year", () => {
    expect(isBirthday("2006-12-01", "2026-12-01")).toBe(true);
    expect(isBirthday("2006-12-02", "2026-12-01")).toBe(false);
    expect(isBirthday(null, "2026-12-01")).toBe(false);
  });
  it("celebrates Feb 29 birthdays on Feb 28 in other years", () => {
    expect(isBirthday("2004-02-29", "2027-02-28")).toBe(true);
    expect(isBirthday("2004-02-29", "2028-02-28")).toBe(false);
    expect(isBirthday("2004-02-29", "2028-02-29")).toBe(true);
  });
  it("gives the age only when the year is known", () => {
    expect(ageOn("2006-12-01", "2026-12-01")).toBe(20);
    expect(ageOn("1800-12-01", "2026-12-01")).toBeNull();
  });
  it("reads birthdays from calendar titles, not birthday plans", () => {
    expect(birthdayFromTitle("Lenny Yu DAY's birthday")).toBe("Lenny Yu DAY");
    expect(birthdayFromTitle("River Tse-Bowell’s Birthday")).toBe(
      "River Tse-Bowell",
    );
    expect(birthdayFromTitle("Birthday: Kaden")).toBe("Kaden");
    expect(birthdayFromTitle("Happy birthday Jordan!")).toBe("Jordan");
    expect(birthdayFromTitle("Dad Kay's Birthday Dinner")).toBeNull();
    expect(birthdayFromTitle("PSYC 100 Lecture")).toBeNull();
  });
});
