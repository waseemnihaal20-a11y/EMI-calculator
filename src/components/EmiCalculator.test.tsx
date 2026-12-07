import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { EmiCalculator } from "./EmiCalculator";

/** Replaces the text in an input, then tabs away so validation messages are revealed. */
async function typeInto(label: string, text: string) {
  const user = userEvent.setup();
  const input = screen.getByLabelText(label);
  await user.clear(input);
  if (text) await user.type(input, text);
  await user.tab();
}

describe("<EmiCalculator />", () => {
  it("shows a result for the default example values", () => {
    render(<EmiCalculator />);

    // ₹5,00,000 at 8.5% for 5 years
    expect(screen.getByTestId("monthly-emi")).toHaveTextContent("₹10,258");
    expect(screen.getByTestId("total-interest")).toHaveTextContent("₹1,15,496");
    expect(screen.getByTestId("total-payment")).toHaveTextContent("₹6,15,496");
  });

  it("recalculates as the user edits the inputs", async () => {
    render(<EmiCalculator />);

    await typeInto("Loan amount", "100000");
    await typeInto("Interest rate (per year)", "10");
    await typeInto("Loan tenure", "1");

    expect(screen.getByTestId("monthly-emi")).toHaveTextContent("₹8,792");
  });

  it("switches tenure between years and months", async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);

    await typeInto("Loan tenure", "60");
    expect(screen.getByText("Loan tenure must be between 1 and 40 years.")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Tenure unit"), "months");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByTestId("monthly-emi")).toHaveTextContent("₹10,258");
  });

  it("shows an error and hides the result when input is invalid", async () => {
    render(<EmiCalculator />);

    await typeInto("Loan amount", "abc");

    expect(screen.getByRole("alert")).toHaveTextContent("Loan amount must be a positive number.");
    expect(screen.getByLabelText("Loan amount")).toHaveAttribute("aria-invalid", "true");
    expect(screen.queryByTestId("monthly-emi")).not.toBeInTheDocument();
    expect(screen.getByText("Enter valid loan details to see your EMI.")).toBeInTheDocument();
  });

  it("does not show errors before the user leaves the field", async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);

    await user.clear(screen.getByLabelText("Loan amount"));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
