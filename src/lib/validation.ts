/**
 * Turns the raw text the user typed into validated numbers.
 *
 * Form inputs always give us strings, so this module is the single place that decides
 * what counts as acceptable input. It returns either:
 *   - { isValid: true,  loan }   → numbers ready for `calculateEmi`
 *   - { isValid: false, errors } → one human-readable message per invalid field
 */
import { LOAN_LIMITS } from "../config";
import { formatNumber } from "./format";
import type { LoanDetails } from "./emi";

export type TenureUnit = "years" | "months";

/** Exactly what the form holds: raw strings plus the selected tenure unit. */
export interface LoanFormValues {
  amount: string;
  interestRate: string;
  tenure: string;
  tenureUnit: TenureUnit;
}

export type LoanFormField = "amount" | "interestRate" | "tenure";
export type LoanFormErrors = Partial<Record<LoanFormField, string>>;

export type ValidationResult =
  | { isValid: true; loan: LoanDetails }
  | { isValid: false; errors: LoanFormErrors };

interface NumberRule {
  label: string;
  min: number;
  max: number;
  /** Most decimal places allowed. 0 means whole numbers only. */
  maxDecimals: number;
  /** Optional unit appended to range messages, e.g. "years". */
  unit?: string;
}

/**
 * Parses one field and checks it against its rule.
 * Commas and spaces are ignored so "5,00,000" and "500 000" are both accepted.
 */
function parseField(raw: string, rule: NumberRule): { value: number } | { error: string } {
  const cleaned = raw.replace(/[,\s]/g, "");

  if (cleaned === "") {
    return { error: `${rule.label} is required.` };
  }
  // Digits, optionally followed by a dot and more digits: "12", "12.5". Rejects "-5", "1e3", "abc".
  if (!/^\d+(\.\d+)?$/.test(cleaned)) {
    return { error: `${rule.label} must be a positive number.` };
  }

  const decimals = cleaned.includes(".") ? cleaned.split(".")[1].length : 0;
  if (decimals > rule.maxDecimals) {
    return {
      error:
        rule.maxDecimals === 0
          ? `${rule.label} must be a whole number.`
          : `${rule.label} can have at most ${rule.maxDecimals} decimal places.`,
    };
  }

  const value = Number(cleaned);
  if (value < rule.min || value > rule.max) {
    return {
      error: `${rule.label} must be between ${formatNumber(rule.min)} and ${formatNumber(rule.max)}${rule.unit ? ` ${rule.unit}` : ""}.`,
    };
  }

  return { value };
}

export function validateLoanForm(values: LoanFormValues): ValidationResult {
  const tenureLimits = values.tenureUnit === "years" ? LOAN_LIMITS.tenureYears : LOAN_LIMITS.tenureMonths;

  const amount = parseField(values.amount, { label: "Loan amount", maxDecimals: 2, ...LOAN_LIMITS.amount });
  const interestRate = parseField(values.interestRate, {
    label: "Interest rate",
    maxDecimals: 2,
    ...LOAN_LIMITS.interestRate,
  });
  const tenure = parseField(values.tenure, {
    label: "Loan tenure",
    maxDecimals: 0,
    unit: values.tenureUnit,
    ...tenureLimits,
  });

  if ("value" in amount && "value" in interestRate && "value" in tenure) {
    return {
      isValid: true,
      loan: {
        principal: amount.value,
        annualInterestRate: interestRate.value,
        tenureMonths: values.tenureUnit === "years" ? tenure.value * 12 : tenure.value,
      },
    };
  }

  const errors: LoanFormErrors = {};
  if ("error" in amount) errors.amount = amount.error;
  if ("error" in interestRate) errors.interestRate = interestRate.error;
  if ("error" in tenure) errors.tenure = tenure.error;
  return { isValid: false, errors };
}
