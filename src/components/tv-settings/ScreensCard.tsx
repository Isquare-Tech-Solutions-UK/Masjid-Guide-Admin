import Badge from '@/components/ui/Badge';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import type { TvScreen } from '@/types/channels';
import { layoutLabel, screenStatus, screensBadge } from '@/lib/channels';
import SettingsCard from './SettingsCard';

/** Connected screens (Figma 09.16): each screen, online or offline, with its layout and Edit; and Connect a screen. */
export default function ScreensCard({ screens, onRename, onConnect }: { screens: TvScreen[]; onRename: (s: TvScreen) => void; onConnect: () => void }) {
  return (
    <SettingsCard title="Connected screens" subtitle={screens.length ? screensBadge(screens.length) : 'No screens yet'}>
      {screens.length > 0 && (
        <ul className="flex flex-col">
          {screens.map((s) => (
            <li key={s.id} className="flex items-center gap-[12px] py-[16px] border-t border-[var(--color-border-default)]">
              <span className={`p-[8px] rounded-[10px] ${s.online ? 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]' : 'bg-[var(--color-bg-danger-subtle)] text-[var(--color-text-danger)]'}`}>
                <MaskIcon src="/icons/access/monitor-mobile.svg" size={20} />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] truncate">{s.name}</p>
                <p className={`font-inter text-[12px] leading-[16px] ${s.online ? 'text-[var(--color-text-tertiary)]' : 'text-[var(--color-text-danger)]'}`}>{layoutLabel(s.layout)} · {screenStatus(s)}</p>
              </div>
              {s.online ? <Badge label="Online" tone="brand" /> : <Badge label="Offline" tone="danger" />}
              <WebButton variant="ghost" size="sm" onClick={() => onRename(s)} aria-label={`Edit ${s.name}`}>Edit</WebButton>
            </li>
          ))}
        </ul>
      )}
      <div className={screens.length ? 'pt-[16px] border-t border-[var(--color-border-default)]' : ''}>
        <WebButton variant="secondary" size="sm" onClick={onConnect}>
          <MaskIcon src="/icons/ui/plus.svg" size={16} />
          Connect a screen
        </WebButton>
      </div>
    </SettingsCard>
  );
}
