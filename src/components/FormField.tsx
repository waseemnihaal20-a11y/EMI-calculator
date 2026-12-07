import type { ChangeEvent, ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  /** Short guidance under the input, e.g. the allowed range. */
  hint?: string;
  /** Validation message. When present the field is shown in its error state. */
  error?: string;
  /** Shown inside the input box before the value, e.g. a currency symbol. */
  prefix?: ReactNode;
  /** Shown inside the input box after the value, e.g. "%" or a unit selector. */
  suffix?: ReactNode;
}

/**
 * A labelled numeric text input with an optional hint and error message.
 *
 * We use `type="text"` with `inputMode="decimal"` rather than `type="number"`: it still opens the
 * numeric keypad on phones, but avoids browser quirks (scroll-to-change, accepting "1e5") and
 * lets users type separators like "5,00,000". Validation is handled by `lib/validation.ts`.
 */
export function FormField({ id, label, value, onChange, onBlur, hint, error, prefix, suffix }: FormFieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  // Screen readers announce the error if there is one, otherwise the hint.
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className={`field${error ? " field--invalid" : ""}`}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>

      <div className="field__control">
        {prefix && <span className="field__affix">{prefix}</span>}
        <input
          id={id}
          className="field__input"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
        />
        {suffix && <span className="field__affix">{suffix}</span>}
      </div>

      {error ? (
        <p id={errorId} className="field__error" role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="field__hint">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
