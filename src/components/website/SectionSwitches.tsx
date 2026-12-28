import Switch from '@/components/ui/Switch';
import { WEBSITE_SECTIONS } from '@/lib/website';
import type { WebsiteSections } from '@/types/channels';

/** One switch per website section (Figma 09.06 step 3). */
export default function SectionSwitches({ sections, onChange }: { sections: WebsiteSections; onChange: (next: WebsiteSections) => void }) {
  return (
    <ul className="flex flex-col gap-[16px]">
      {WEBSITE_SECTIONS.map((o) => (
        <li key={o.key} className="flex items-center gap-[16px]">
          <span className="flex-1 min-w-0 font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)]">{o.label}</span>
          <Switch checked={sections[o.key]} onChange={(v) => onChange({ ...sections, [o.key]: v })} label={o.label} />
        </li>
      ))}
    </ul>
  );
}
