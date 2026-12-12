'use client';

import { forwardRef, useState, type ComponentProps } from 'react';
import MaskIcon from './MaskIcon';
import WebField from './WebField';

/** A password Web Field with a Show / Hide button, so people can check what they typed. */
const PasswordField = forwardRef<HTMLInputElement, Omit<ComponentProps<typeof WebField>, 'type' | 'suffix'>>(function PasswordField(props, ref) {
  const [shown, setShown] = useState(false);
  return (
    <WebField
      ref={ref}
      {...props}
      type={shown ? 'text' : 'password'}
      suffix={
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-pressed={shown}
          aria-label={shown ? 'Hide password' : 'Show password'}
          className="h-[40px] shrink-0 flex items-center gap-[6px] px-[12px] rounded-[8px] border border-[var(--color-border-default)] font-inter font-medium text-[13px] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]"
        >
          <MaskIcon src="/icons/line/eye.svg" size={16} />
          {shown ? 'Hide' : 'Show'}
        </button>
      }
    />
  );
});

export default PasswordField;
