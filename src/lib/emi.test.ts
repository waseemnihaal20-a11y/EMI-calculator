import { calculateEmi } from "./emi";

describe("calculateEmi", () => {
  it("matches a well-known reference value (₹1,00,000 at 10% for 12 months)", () => {
    const result = calculateEmi({ principal: 100_000, annualInterestRate: 10, tenureMonths: 12 });

    expect(result.monthlyEmi).toBeCloseTo(8791.59, 2);
  });

  it("matches a typical home-loan value (₹25,00,000 at 9% for 20 years)", () => {
    const result = calculateEmi({ principal: 2_500_000, annualInterestRate: 9, tenureMonths: 240 });

    expect(result.monthlyEmi).toBeCloseTo(22493.15, 2);
  });

  it("derives total payment and total interest from the EMI", () => {
    const result = calculateEmi({ principal: 500_000, annualInterestRate: 8.5, tenureMonths: 60 });

    expect(result.totalPayment).toBeCloseTo(result.monthlyEmi * 60, 6);
    expect(result.totalInterest).toBeCloseTo(result.totalPayment - 500_000, 6);
    expect(result.totalInterest).toBeCloseTo(115495.94, 2);
  });

  it("splits the principal evenly when the interest rate is 0%", () => {
    const result = calculateEmi({ principal: 120_000, annualInterestRate: 0, tenureMonths: 12 });

    expect(result).toEqual({ monthlyEmi: 10_000, totalInterest: 0, totalPayment: 120_000 });
  });
});
