/**
 * Formats a numeric amount for display while keeping the API value numeric.
 * Accepts pasted values with or without grouping separators.
 */
export function formatAmountInput(value: string): string {
  const normalized = value.replace(/,/g, '').replace(/[^0-9.]/g, '');
  const decimalIndex = normalized.indexOf('.');
  const whole = decimalIndex >= 0 ? normalized.slice(0, decimalIndex) : normalized;
  const fraction = decimalIndex >= 0 ? normalized.slice(decimalIndex + 1).replace(/\./g, '') : undefined;
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
}

/** Converts a formatted amount field value into a number suitable for JSON requests. */
export function parseAmountInput(value: string): number {
  const parsed = Number(value.replace(/,/g, '').trim());
  return Number.isFinite(parsed) ? parsed : 0;
}
