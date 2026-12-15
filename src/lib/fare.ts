// Upfront fare for a ride, in integer US cents.
// Pure TypeScript: no React, Expo or Firebase imports, because this file is
// also copied into functions/ so the app's preview and the server's charge
// use the same math. Import other src/lib files with relative paths only.

/** Integer number of US cents (Stripe's `amount` uses the same unit). */
export type Cents = number;

export const BASE_CENTS = 250;
export const PER_KM_CENTS = 120;
export const PER_MINUTE_CENTS = 30;
export const MINIMUM_CENTS = 600;

/**
 * max(MINIMUM, BASE + PER_KM × km + PER_MIN × minutes), rounded to whole cents.
 * Example: 8 km and 15 min → 250 + 960 + 450 = 1660 cents ($16.60).
 */
export function computeFare(
  distanceMeters: number,
  durationSeconds: number,
): Cents {
  if (!isValidAmount(distanceMeters) || !isValidAmount(durationSeconds)) {
    throw new RangeError(
      "distanceMeters and durationSeconds must be finite numbers >= 0",
    );
  }

  const km = distanceMeters / 1000;
  const minutes = durationSeconds / 60;
  const fare = BASE_CENTS + PER_KM_CENTS * km + PER_MINUTE_CENTS * minutes;

  return Math.round(Math.max(MINIMUM_CENTS, fare));
}

function isValidAmount(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}
