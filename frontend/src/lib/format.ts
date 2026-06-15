// Default display currency. AgroMarket is a Bolivian marketplace, so prices are
// shown in bolivianos (Bs) using the "Bs 1.800,00" convention.
export const DEFAULT_CURRENCY = "BOB";

function formatBs(value: number): string {
  const parts = value.toFixed(2).split(".");
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `Bs ${intPart},${parts[1]}`;
}

/**
 * Formats a monetary amount for display. Accepts numbers or numeric strings
 * (Postgres `numeric` columns arrive as strings over JSON), guarding against
 * NaN and floating-point noise like `23.969999`.
 *
 * For BOB it renders the Bolivian "Bs 1.800,00" style; any other currency
 * falls back to Intl.NumberFormat.
 */
export function formatCurrency(
  amount: number | string | null | undefined,
  currency: string = DEFAULT_CURRENCY,
): string {
  const value = Number(amount);
  const safe = Number.isFinite(value) ? value : 0;

  if (currency.toUpperCase() === "BOB") {
    return formatBs(safe);
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(safe);
}

/** Like formatCurrency but drops the decimals when the amount is a whole number. */
export function formatCurrencyShort(
  amount: number | string | null | undefined,
  currency: string = DEFAULT_CURRENCY,
): string {
  const value = Number(amount);
  const safe = Number.isFinite(value) ? value : 0;

  if (currency.toUpperCase() === "BOB" && Number.isInteger(safe)) {
    return `Bs ${String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
  }
  return formatCurrency(safe, currency);
}
