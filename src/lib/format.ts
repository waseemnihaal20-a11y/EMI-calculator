/**
 * Display helpers. Formatting lives here so the maths in `emi.ts` stays pure
 * and the UI never has to think about locales.
 */
import { CURRENCY } from "../config";

const currencyFormatter = new Intl.NumberFormat(CURRENCY.locale, {
  style: "currency",
  currency: CURRENCY.code,
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat(CURRENCY.locale);

/** 524387.6 → "₹5,24,388" (rounded to the nearest whole unit). */
export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

/** 100000 → "1,00,000" */
export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}
