import Switch from '@/components/ui/Switch';
import type { TvDisplay } from '@/types/channels';
import SettingsCard from './SettingsCard';

const OPTIONS: { key: keyof TvDisplay; label: string; hint: string }[] = [
  { key: 'showAnnouncements', label: 'Announcements marked “Show on TV”', hint: 'Take turns in the side panel, one at a time' },
  { key: 'showEvents', label: 'Upcoming events', hint: 'Next 3 events, in the same side panel' },
  { key: 'showCampaign', label: 'Donation campaign with QR code', hint: 'People scan it with their phone to give' },
  { key: 'nightMode', label: 'Night mode', hint: 'Show a dim clock and Fajr time from 2½ hours after Isha Jama’ah until 1 hour before the Fajr Adhan.' },
];

/** What the screens show (Figma 09.16): four switches beside the always-on prayer times. */
export default function DisplayCard({ display, onChange }: { display: TvDisplay; onChange: (key: keyof TvDisplay, value: boolean) => void }) {
  return (
    <SettingsCard title="What the screens show" subtitle="These settings apply to all connected screens.">
      <ul className="flex flex-col gap-[16px]">
        {OPTIONS.map((o) => (
          <li key={o.key} className="flex items-center gap-[16px]">
            <div className="flex-1 min-w-0">
              <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{o.label}</p>
              <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{o.hint}</p>
            </div>
            <Switch checked={display[o.key]} onChange={(v) => onChange(o.key, v)} label={o.label} />
          </li>
        ))}
      </ul>
    </SettingsCard>
  );
}
