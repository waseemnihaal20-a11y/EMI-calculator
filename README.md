# Loan EMI Calculator

A small web app that calculates the **monthly EMI** (Equated Monthly Instalment) for a loan, plus the
**total interest** and **total amount payable**. Built with React and TypeScript; React is the only
runtime dependency.

![Calculator showing a ₹5,00,000 loan at 8.5% for 5 years: EMI ₹10,258](docs/screenshot.png)

## Features

- Inputs for **loan amount**, **annual interest rate** and **tenure** (in years or months)
- Results update **live** as you type
- **Input validation** with clear, per-field messages (required, numeric, range, decimal places)
- Accepts thousands separators, so `5,00,000` and `500000` both work
- Supports **0% interest** loans
- Visual split of principal vs. interest
- Accessible: labelled inputs, errors linked to fields with `aria-describedby`, results announced to screen readers
- Responsive layout for desktop and mobile

## Quick start

Requires [Node.js](https://nodejs.org/) **22.22 or newer** (24 LTS recommended; an `.nvmrc` is included,
so `nvm use` picks the right version).

```bash
npm install      # install dependencies
npm run dev      # start a local development server
```

The terminal prints the address to open (by default `http://localhost:5173`, or the next free port).
This is only for local development. To deploy, run `npm run build`: it creates static files in
`dist/` that can be hosted on any static host (Netlify, Vercel, GitHub Pages, S3, Nginx, …).

| Command             | What it does                                     |
| ------------------- | ------------------------------------------------ |
| `npm run dev`       | Start the development server with hot reload     |
| `npm test`          | Run all tests once                               |
| `npm run test:watch` | Re-run tests on every file change               |
| `npm run typecheck` | Check types without building                     |
| `npm run build`     | Type-check and create a production build in `dist/` |
| `npm run preview`   | Serve the production build locally               |

## Project structure

```
.
├── index.html                  HTML page that loads the app
├── src/
│   ├── main.tsx                Entry point: mounts <App /> into the page
│   ├── App.tsx                 Page layout (title + calculator)
│   ├── config.ts               ⚙️  Currency, input limits and default values
│   │
│   ├── lib/                    Plain TypeScript – no React, easy to test and reuse
│   │   ├── emi.ts              The EMI formula
│   │   ├── validation.ts       Turns raw input text into numbers or error messages
│   │   ├── format.ts           Currency / number formatting
│   │   └── *.test.ts           Unit tests for the above
│   │
│   ├── components/             React UI
│   │   ├── EmiCalculator.tsx   Holds form state; connects inputs → validation → maths → results
│   │   ├── FormField.tsx       Reusable labelled input with hint and error message
│   │   ├── ResultSummary.tsx   Displays EMI, interest and total
│   │   └── *.test.tsx          Tests that use the component like a real user would
│   │
│   └── styles/global.css       All styles (BEM-style class names)
│
├── vite.config.ts              Build tool and test runner config
└── tsconfig.json               TypeScript settings
```

**The key idea:** business logic (`lib/`) is kept separate from the UI (`components/`).
`lib/` is ordinary TypeScript that could be copied into a Node script, a backend or another framework
unchanged. The components only handle state and rendering.

## How it works

```
 user types ──► EmiCalculator (raw strings)
                    │
                    ▼
             validateLoanForm()  ──► errors? ──► shown under each field (after the user leaves it)
                    │ valid
                    ▼
               calculateEmi()
                    │
                    ▼
              <ResultSummary />
```

1. Each input stores exactly what the user typed, as a string.
2. On every change, `validateLoanForm` (in `lib/validation.ts`) parses and checks all three values.
3. If everything is valid, `calculateEmi` (in `lib/emi.ts`) computes the result, which is displayed.
4. Error messages appear once the user leaves a field (or presses Enter), so nobody is
   interrupted mid-typing.

### The formula

The standard reducing-balance EMI formula, used by banks:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)

P = loan amount
r = monthly interest rate = annual rate ÷ 12 ÷ 100
n = tenure in months
```

If the interest rate is 0%, the EMI is just `P ÷ n`.

```
Total amount payable = EMI × n
Total interest       = Total amount payable − P
```

Results are calculated at full precision and rounded to whole rupees only for display.

### Validation rules

| Field         | Rules                                                                 |
| ------------- | --------------------------------------------------------------------- |
| Loan amount   | Required · number · ₹1,000 – ₹10,00,00,000 · up to 2 decimal places   |
| Interest rate | Required · number · 0% – 50% per year · up to 2 decimal places        |
| Tenure        | Required · whole number · 1 – 40 years, or 1 – 480 months             |

Negative numbers, scientific notation (`1e5`) and other text are rejected.
All limits live in `src/config.ts` and can be changed there.

## Configuration

Edit `src/config.ts` to change the currency, input limits or starting values — no other code
needs to change. For example, for US dollars:

```ts
export const CURRENCY = { code: "USD", symbol: "$", locale: "en-US" } as const;
```

## Testing

```bash
npm test
```

- `lib/emi.test.ts` checks the formula against well-known reference values
  (e.g. ₹1,00,000 at 10% for 12 months = ₹8,791.59) and the 0% edge case.
- `lib/validation.test.ts` covers valid input and every error message.
- `components/EmiCalculator.test.tsx` renders the calculator and drives it like a user:
  typing, switching units and checking what appears on screen.

## Tech choices

| Tool                                    | Why                                                       |
| --------------------------------------- | --------------------------------------------------------- |
| [React](https://react.dev)              | Component-based UI, as requested                          |
| [TypeScript](https://www.typescriptlang.org) | Types document the shape of the data and catch mistakes early |
| [Vite](https://vite.dev)                | Fast dev server and build with almost no configuration    |
| [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com) | Fast tests that check behaviour, not implementation details |
| Plain CSS                               | The app is small; a CSS framework would add more than it saves |
