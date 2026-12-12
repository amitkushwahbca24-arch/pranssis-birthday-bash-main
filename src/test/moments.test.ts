import { describe, expect, it } from "vitest";

import { isMomentsPasscode, sanitizePasscode } from "@/lib/moments";

describe("Moments passcode", () => {
  it("opens the moments only with 3695", () => {
    expect(isMomentsPasscode("3695")).toBe(true);
    expect(isMomentsPasscode("3696")).toBe(false);
    expect(isMomentsPasscode("")).toBe(false);
  });

  it("accepts four numeric digits only", () => {
    expect(sanitizePasscode("3a6b9c5d7")).toBe("3695");
  });
});
