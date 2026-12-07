import { EmiCalculator } from "./components/EmiCalculator";

export function App() {
  return (
    <main className="page">
      <header className="page__header">
        <h1>Loan EMI Calculator</h1>
        <p>Find out your monthly instalment and how much interest you will pay over the loan.</p>
      </header>

      <EmiCalculator />
    </main>
  );
}
