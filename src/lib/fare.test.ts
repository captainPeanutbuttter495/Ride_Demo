import { computeFare, MINIMUM_CENTS } from "./fare";

describe("computeFare", () => {
  it("matches the documented example: 8 km, 15 min = 1660 cents", () => {
    expect(computeFare(8000, 15 * 60)).toBe(1660);
  });

  it("charges the minimum for a zero-length trip", () => {
    expect(computeFare(0, 0)).toBe(MINIMUM_CENTS);
  });

  it("charges the minimum when the formula comes out lower", () => {
    // 250 + 120 × 1 + 30 × 2 = 430, below the 600 minimum
    expect(computeFare(1000, 120)).toBe(600);
  });

  it("uses the formula once it passes the minimum", () => {
    // 250 + 120 × 2 + 30 × 5 = 640
    expect(computeFare(2000, 300)).toBe(640);
  });

  it("rounds to whole cents", () => {
    // 250 + 120 × 5.4321 + 30 × (1234 / 60) = 1518.85... → 1519
    const cents = computeFare(5432.1, 1234);
    expect(Number.isInteger(cents)).toBe(true);
    expect(cents).toBe(1519);
  });

  it.each([
    [-1, 60],
    [1000, -1],
    [Number.NaN, 60],
    [1000, Number.POSITIVE_INFINITY],
  ])("rejects invalid input (%p m, %p s)", (meters, seconds) => {
    expect(() => computeFare(meters, seconds)).toThrow(RangeError);
  });
});
