import type { EmiResult } from "../lib/emi";
import { formatCurrency } from "../lib/format";

interface ResultSummaryProps {
  /** `null` while the form has invalid input. */
  result: EmiResult | null;
  principal: number | null;
}

/** Read-only panel showing the EMI and the cost breakdown of the loan. */
export function ResultSummary({ result, principal }: ResultSummaryProps) {
  return (
    <section className="result" aria-labelledby="result-title" aria-live="polite">
      <h2 id="result-title" className="result__title">
        Monthly EMI
      </h2>

      {result && principal !== null ? (
        <>
          <p className="result__emi" data-testid="monthly-emi">
            {formatCurrency(result.monthlyEmi)}
          </p>

          <PrincipalInterestBar principal={principal} interest={result.totalInterest} />

          <dl className="result__breakdown">
            <div className="result__row">
              <dt>
                <span className="dot dot--principal" aria-hidden="true" /> Principal amount
              </dt>
              <dd>{formatCurrency(principal)}</dd>
            </div>
            <div className="result__row">
              <dt>
                <span className="dot dot--interest" aria-hidden="true" /> Total interest
              </dt>
              <dd data-testid="total-interest">{formatCurrency(result.totalInterest)}</dd>
            </div>
            <div className="result__row result__row--total">
              <dt>Total amount payable</dt>
              <dd data-testid="total-payment">{formatCurrency(result.totalPayment)}</dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="result__placeholder">Enter valid loan details to see your EMI.</p>
      )}
    </section>
  );
}

/** A simple horizontal bar showing how the total repayment splits into principal and interest. */
function PrincipalInterestBar({ principal, interest }: { principal: number; interest: number }) {
  const principalShare = (principal / (principal + interest)) * 100;

  return (
    <div
      className="split-bar"
      role="img"
      aria-label={`Principal is ${Math.round(principalShare)}% and interest is ${Math.round(100 - principalShare)}% of the total amount payable`}
    >
      <div className="split-bar__principal" style={{ width: `${principalShare}%` }} />
    </div>
  );
}
