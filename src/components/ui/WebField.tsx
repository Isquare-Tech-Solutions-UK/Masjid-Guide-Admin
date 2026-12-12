'use client';

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';

interface WebFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> {
  label: string;
  /** Grey hint under the field. Hidden while there is an error. */
  helper?: string;
  /** Red message under the field; also turns the border red. */
  error?: string;
  /** Something after the input on the same line, e.g. a Show password button. */
  suffix?: ReactNode;
  className?: string;
}

/**
 * Admin 2.0 text field (Figma "Web Field"): 40 high, radius 8, label above,
 * helper or error below. Focus shows a 1.5 px brand border.
 */
const WebField = forwardRef<HTMLInputElement, WebFieldProps>(function WebField(
  { label, helper, error, suffix, className = '', id, ...input },
  ref
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const noteId = `${fieldId}-note`;
  const note = error ?? helper;

  return (
    <div className={`flex flex-col gap-[6px] w-full ${className}`}>
      <label htmlFor={fieldId} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">
        {label}
      </label>
      {suffix ? (
        <div className="flex items-center gap-[8px]">
          <input
            ref={ref}
            id={fieldId}
            aria-invalid={error ? true : undefined}
            aria-describedby={note ? noteId : undefined}
            className={`h-[40px] flex-1 min-w-0 px-[12px] rounded-[8px] bg-[var(--color-bg-surface)] font-inter text-[14px] leading-[20px]
              text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none transition-colors
              ${error
                ? 'border border-[var(--color-border-danger)] focus:border-[1.5px]'
                : 'border border-[var(--color-border-default)] focus:border-[1.5px] focus:border-[var(--color-border-brand)]'
              }`}
            {...input}
          />
          {suffix}
        </div>
      ) : (
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          className={`h-[40px] w-full px-[12px] rounded-[8px] bg-[var(--color-bg-surface)] font-inter text-[14px] leading-[20px]
            text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none transition-colors
            ${error
              ? 'border border-[var(--color-border-danger)] focus:border-[1.5px]'
              : 'border border-[var(--color-border-default)] focus:border-[1.5px] focus:border-[var(--color-border-brand)]'
            }`}
          {...input}
        />
      )}
      {note && (
        <p
          id={noteId}
          className={`font-inter text-[12px] leading-[16px] ${error ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-tertiary)]'}`}
        >
          {note}
        </p>
      )}
    </div>
  );
});

export default WebField;
