import WebButton from '@/components/ui/WebButton';
import { DEFAULT_TV_THEME, type TvTheme } from '@/lib/tv-themes';
import { PLAN_LABEL, colourSetsOnPlan, type Plan } from '@/lib/plans';
import { usePlanCatalogue } from '@/lib/plan-catalogue';
import SettingsCard from './SettingsCard';
import ThemeDots from './ThemeDots';

/** Screen colours (Figma 09.16): the chosen theme and Change colours. */
export default function ColoursCard({ theme, plan, onChange }: { theme: TvTheme; plan: Plan; onChange: () => void }) {
  usePlanCatalogue();
  return (
    <SettingsCard title="Screen colours" subtitle="One look for all your screens. Prayer times stay large and clear in every colour.">
      <div className="flex items-center gap-[12px]">
        <ThemeDots theme={theme} />
        <div className="flex-1 min-w-0">
          <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{theme.name}</p>
          <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
            {theme.description}{theme.key === DEFAULT_TV_THEME ? ' · default' : ''} · {colourSetsOnPlan(plan)} on your {PLAN_LABEL[plan]} plan
          </p>
        </div>
        <WebButton size="sm" onClick={onChange} className="!bg-[var(--color-bg-brand-subtle)] !text-[var(--color-text-brand)] hover:!bg-[#dcefe3]">Change colours</WebButton>
      </div>
    </SettingsCard>
  );
}
