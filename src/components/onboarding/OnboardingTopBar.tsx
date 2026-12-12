import MaskIcon from '@/components/ui/MaskIcon';
import WebButton from '@/components/ui/WebButton';
import MasjidLogo from '@/components/my-masjid/MasjidLogo';

interface OnboardingTopBarProps {
  masjidName: string;
  logoUrl?: string | null;
  onHelp: () => void;
  /** Left out on the last screen (13.07): there is nothing left to skip. */
  onSkip?: () => void;
}

/** Figma "Onboarding Top Bar" (13.02–13.07): the masjid, Help and Skip for now; no main menu. */
export default function OnboardingTopBar({ masjidName, logoUrl, onHelp, onSkip }: OnboardingTopBarProps) {
  return (
    <header className="w-full h-[72px] shrink-0 bg-[var(--color-bg-surface)] border-b border-[var(--color-border-default)] px-[16px] sm:px-[32px] flex items-center justify-between gap-[12px]">
      <div className="flex items-center gap-[12px] min-w-0">
        <MasjidLogo url={logoUrl} size={40} />
        <div className="flex flex-col gap-[2px] min-w-0">
          <span className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)] truncate">{masjidName}</span>
          <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Admin · Getting started</span>
        </div>
      </div>
      <div className="flex items-center gap-[8px] shrink-0">
        <WebButton variant="secondary" size="sm" onClick={onHelp}>
          <MaskIcon src="/icons/line/info-circle.svg" size={16} />
          Help
        </WebButton>
        {onSkip && (
          <WebButton variant="ghost" size="sm" onClick={onSkip}>
            Skip for now
          </WebButton>
        )}
      </div>
    </header>
  );
}
