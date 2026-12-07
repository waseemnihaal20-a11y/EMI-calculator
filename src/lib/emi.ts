/**
 * Pure EMI maths. No React, no formatting, no validation – just numbers in, numbers out.
 *
 * EMI (Equated Monthly Instalment) uses the standard reducing-balance formula:
 *
 *     EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
 *
 *   P = principal (loan amount)
 *   r = monthly interest rate  (annual rate ÷ 12 ÷ 100)
 *   n = tenure in months
 *
 * When the interest rate is 0 the formula divides by zero, so the EMI is simply P ÷ n.
 */

export interface LoanDetails {
  /** Amount borrowed. */
  principal: number;
  /** Yearly interest rate in percent, e.g. 8.5 for 8.5%. */
  annualInterestRate: number;
  /** Number of monthly instalments. */
  tenureMonths: number;
}

export interface EmiResult {
  monthlyEmi: number;
  totalInterest: number;
  /** Principal + total interest: everything the borrower pays back. */
  totalPayment: number;
}

export function calculateEmi({ principal, annualInterestRate, tenureMonths }: LoanDetails): EmiResult {
  const monthlyRate = annualInterestRate / 12 / 100;

  const monthlyEmi =
    monthlyRate === 0
      ? principal / tenureMonths
      : (principal * monthlyRate * (1 + monthlyRate) ** tenureMonths) /
        ((1 + monthlyRate) ** tenureMonths - 1);

  const totalPayment = monthlyEmi * tenureMonths;
  const totalInterest = totalPayment - principal;

  return { monthlyEmi, totalInterest, totalPayment };
}
