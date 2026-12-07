import { useState, type FormEvent } from "react";
import { CURRENCY, DEFAULT_FORM_VALUES, LOAN_LIMITS } from "../config";
import { calculateEmi } from "../lib/emi";
import { formatNumber } from "../lib/format";
import {
  validateLoanForm,
  type LoanFormField,
  type LoanFormValues,
  type TenureUnit,
} from "../lib/validation";
import { FormField } from "./FormField";
import { ResultSummary } from "./ResultSummary";

/**
 * The calculator: owns the form state and wires inputs → validation → EMI maths → results.
 *
 * Flow on every keystroke:
 *   1. `values` holds the raw text of each input.
 *   2. `validateLoanForm` turns it into numbers, or a list of errors.
 *   3. If valid, `calculateEmi` produces the result shown in <ResultSummary />.
 *
 * Errors only appear after a field has been "touched" (the user left it, or pressed Enter),
 * so people aren't shouted at while they are still typing.
 */
export function EmiCalculator() {
  const [values, setValues] = useState<LoanFormValues>(DEFAULT_FORM_VALUES);
  const [touched, setTouched] = useState<Partial<Record<LoanFormField, boolean>>>({});

  const validation = validateLoanForm(values);
  const result = validation.isValid ? calculateEmi(validation.loan) : null;
  const principal = validation.isValid ? validation.loan.principal : null;

  const errorFor = (field: LoanFormField) =>
    !validation.isValid && touched[field] ? validation.errors[field] : undefined;

  const updateField = (field: keyof LoanFormValues, value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const markTouched = (field: LoanFormField) => setTouched((current) => ({ ...current, [field]: true }));

  // Results update live, so "submitting" (pressing Enter) only needs to reveal any errors.
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setTouched({ amount: true, interestRate: true, tenure: true });
  };

  const tenureLimits = values.tenureUnit === "years" ? LOAN_LIMITS.tenureYears : LOAN_LIMITS.tenureMonths;

  return (
    <div className="calculator">
      <form className="calculator__form" onSubmit={handleSubmit} noValidate aria-label="Loan details">
        <FormField
          id="amount"
          label="Loan amount"
          prefix={CURRENCY.symbol}
          value={values.amount}
          onChange={(value) => updateField("amount", value)}
          onBlur={() => markTouched("amount")}
          hint={`${CURRENCY.symbol}${formatNumber(LOAN_LIMITS.amount.min)} – ${CURRENCY.symbol}${formatNumber(LOAN_LIMITS.amount.max)}`}
          error={errorFor("amount")}
        />

        <FormField
          id="interest-rate"
          label="Interest rate (per year)"
          suffix="%"
          value={values.interestRate}
          onChange={(value) => updateField("interestRate", value)}
          onBlur={() => markTouched("interestRate")}
          hint={`${LOAN_LIMITS.interestRate.min}% – ${LOAN_LIMITS.interestRate.max}%`}
          error={errorFor("interestRate")}
        />

        <FormField
          id="tenure"
          label="Loan tenure"
          value={values.tenure}
          onChange={(value) => updateField("tenure", value)}
          onBlur={() => markTouched("tenure")}
          hint={`${tenureLimits.min} – ${tenureLimits.max} ${values.tenureUnit}`}
          error={errorFor("tenure")}
          suffix={
            <select
              className="field__unit"
              aria-label="Tenure unit"
              value={values.tenureUnit}
              onChange={(event) => updateField("tenureUnit", event.target.value as TenureUnit)}
            >
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          }
        />
      </form>

      <ResultSummary result={result} principal={principal} />
    </div>
  );
}
