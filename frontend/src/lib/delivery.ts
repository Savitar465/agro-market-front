/**
 * Mirror of the backend delivery rule (see backend common/delivery): orders
 * before 18:00 Bolivia time (UTC-4) arrive next day, after the cutoff the day
 * after, skipping Sundays. Used for the *prospective* "si pedís ahora" estimate
 * on the product page; an order's real ETA is stamped server-side.
 */
const OFFSET_MS = 4 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const CUTOFF_HOUR = 18;

export function estimatedDeliveryFromNow(now: Date = new Date()): Date {
  const local = new Date(now.getTime() - OFFSET_MS);
  const beforeCutoff = local.getUTCHours() < CUTOFF_HOUR;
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
  if (deliver.getUTCDay() === 0) {
    deliver = new Date(deliver.getTime() + DAY_MS);
  }
  return new Date(deliver.getTime() + OFFSET_MS);
}

/** Local calendar-day difference (target − today), ignoring the time of day. */
function dayDelta(target: Date, today: Date): number {
  const a = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
  const b = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((a - b) / DAY_MS);
}

/**
 * Friendly delivery label for a date: "hoy" / "mañana" / "pasado mañana" or a
 * full weekday + date. Returns null for missing/invalid input.
 */
export function formatDeliveryEstimate(
  value?: string | Date | null,
): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const long = date.toLocaleDateString("es-BO", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  });

  const delta = dayDelta(date, new Date());
  if (delta <= 0) return "hoy";
  if (delta === 1) return `mañana, ${long}`;
  if (delta === 2) return `pasado mañana, ${long}`;
  return long;
}
