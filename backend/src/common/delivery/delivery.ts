/**
 * Delivery-window rule: "pedidos antes de las 18:00 se entregan al día
 * siguiente". Orders placed before the cutoff arrive the next day; after the
 * cutoff, the day after. Sundays are skipped (no delivery). Times are evaluated
 * in Bolivia local time (UTC-4, no DST).
 */
const OFFSET_MS = 4 * 60 * 60 * 1000; // Bolivia is UTC-4 year-round.
const DAY_MS = 24 * 60 * 60 * 1000;
const CUTOFF_HOUR = 18; // 18:00 local.

/**
 * Estimated delivery instant for an order placed at `now`. The returned Date is
 * the end of the delivery window (18:00 local) on the scheduled day, in UTC.
 */
export function computeEstimatedDelivery(now: Date): Date {
  // Shift into Bolivia local time so the calendar-day math uses the wall clock.
  const local = new Date(now.getTime() - OFFSET_MS);
  const beforeCutoff = local.getUTCHours() < CUTOFF_HOUR;

  // Local calendar date at 18:00 (still expressed in "local-as-UTC" fields).
  let deliver = new Date(
    Date.UTC(
      local.getUTCFullYear(),
      local.getUTCMonth(),
      local.getUTCDate(),
      CUTOFF_HOUR,
      0,
      0,
    ),
  );
  deliver = new Date(deliver.getTime() + (beforeCutoff ? 1 : 2) * DAY_MS);

  // No Sunday delivery — push to Monday.
  if (deliver.getUTCDay() === 0) {
    deliver = new Date(deliver.getTime() + DAY_MS);
  }

  // Convert the local 18:00 back to a real UTC instant.
  return new Date(deliver.getTime() + OFFSET_MS);
}
