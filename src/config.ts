/**
 * App-wide settings in one place.
 * Change these values to adapt the calculator (e.g. a different currency or loan limits)
 * without touching any logic or UI code.
 */

export const CURRENCY = {
  code: "INR",
  symbol: "₹",
  locale: "en-IN",
} as const;

/** Allowed ranges for each input. Used by validation and shown as hints in the form. */
export const LOAN_LIMITS = {
  amount: { min: 1_000, max: 100_000_000 },
  interestRate: { min: 0, max: 50 }, // annual, in percent
  tenureYears: { min: 1, max: 40 },
  tenureMonths: { min: 1, max: 480 },
} as const;

/** Values the form starts with, so the user sees a worked example straight away. */
export const DEFAULT_FORM_VALUES = {
  amount: "500000",
  interestRate: "8.5",
  tenure: "5",
  tenureUnit: "years",
} as const;
