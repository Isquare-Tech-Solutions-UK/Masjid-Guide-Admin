/** The checklist under a new password: each rule ticks once it is met. */
export default function PasswordRules({ rules }: { rules: { label: string; met: boolean }[] }) {
  return (
    <ul className="flex flex-col gap-[12px] p-[16px] rounded-[16px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      {rules.map((rule) => (
        <li key={rule.label} className="flex items-center gap-[8px]">
          <span className={`size-[18px] rounded-full flex items-center justify-center shrink-0 ${rule.met ? 'bg-[var(--color-bg-brand)]' : 'bg-[var(--color-bg-disabled)]'}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/access/check-12.svg" alt="" width={12} height={12} />
          </span>
          <span className={`font-inter text-[13px] leading-[18px] ${rule.met ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-tertiary)]'}`}>
            {rule.label}
            <span className="sr-only">{rule.met ? ' (done)' : ' (not yet)'}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
