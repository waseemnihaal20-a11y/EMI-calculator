import { validateLoanForm, type LoanFormValues } from "./validation";

const validForm: LoanFormValues = { amount: "500000", interestRate: "8.5", tenure: "5", tenureUnit: "years" };

/** Returns the error for one field after overriding some form values. */
function errorsFor(overrides: Partial<LoanFormValues>) {
  const result = validateLoanForm({ ...validForm, ...overrides });
  return result.isValid ? {} : result.errors;
}

describe("validateLoanForm", () => {
  it("returns parsed numbers for valid input, converting years to months", () => {
    expect(validateLoanForm(validForm)).toEqual({
      isValid: true,
      loan: { principal: 500_000, annualInterestRate: 8.5, tenureMonths: 60 },
    });
  });

  it("keeps tenure as-is when the unit is months", () => {
    const result = validateLoanForm({ ...validForm, tenure: "18", tenureUnit: "months" });

    expect(result.isValid && result.loan.tenureMonths).toBe(18);
  });

  it("accepts thousands separators and surrounding spaces", () => {
    const result = validateLoanForm({ ...validForm, amount: " 5,00,000 " });

    expect(result.isValid && result.loan.principal).toBe(500_000);
  });

  it("accepts a 0% interest rate", () => {
    expect(validateLoanForm({ ...validForm, interestRate: "0" }).isValid).toBe(true);
  });

  it.each([
    ["", "Loan amount is required."],
    ["abc", "Loan amount must be a positive number."],
    ["-5000", "Loan amount must be a positive number."],
    ["1e6", "Loan amount must be a positive number."],
    ["999", "Loan amount must be between 1,000 and 10,00,00,000."],
    ["100000001", "Loan amount must be between 1,000 and 10,00,00,000."],
    ["5000.123", "Loan amount can have at most 2 decimal places."],
  ])("rejects loan amount %j", (amount, message) => {
    expect(errorsFor({ amount }).amount).toBe(message);
  });

  it.each([
    ["", "Interest rate is required."],
    ["50.5", "Interest rate must be between 0 and 50."],
    ["8.555", "Interest rate can have at most 2 decimal places."],
  ])("rejects interest rate %j", (interestRate, message) => {
    expect(errorsFor({ interestRate }).interestRate).toBe(message);
  });

  it.each([
    ["", "years", "Loan tenure is required."],
    ["0", "years", "Loan tenure must be between 1 and 40 years."],
    ["41", "years", "Loan tenure must be between 1 and 40 years."],
    ["2.5", "years", "Loan tenure must be a whole number."],
    ["481", "months", "Loan tenure must be between 1 and 480 months."],
  ] as const)("rejects tenure %j %s", (tenure, tenureUnit, message) => {
    expect(errorsFor({ tenure, tenureUnit }).tenure).toBe(message);
  });

  it("reports every invalid field at once", () => {
    expect(Object.keys(errorsFor({ amount: "", interestRate: "x", tenure: "" }))).toEqual([
      "amount",
      "interestRate",
      "tenure",
    ]);
  });
});
