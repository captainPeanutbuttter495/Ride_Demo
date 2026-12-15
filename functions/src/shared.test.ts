// Proves the shared-code pipeline end to end: computeFare is written in the
// app's src/lib, copied into src/shared by copy-shared.mjs, and used here.
import { computeFare, MINIMUM_CENTS } from "./shared/fare";

describe("shared code from src/lib", () => {
  it("computes the documented fare: 8 km, 15 min = 1660 cents", () => {
    expect(computeFare(8000, 15 * 60)).toBe(1660);
  });

  it("applies the minimum fare", () => {
    expect(computeFare(0, 0)).toBe(MINIMUM_CENTS);
  });
});
