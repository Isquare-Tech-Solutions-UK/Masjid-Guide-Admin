import { parseServerTime, zoneLabel } from '@/lib/masjid-time';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import type { TvEmergency } from '@/types/channels';

function timeOf(iso: string) {
  return `${parseServerTime(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} ${zoneLabel()}`;
}

/**
 * Emergency message (Figma 09.16, 09.23): a red card offering Show a message,
 * or, while one is up, what it says, since when and until when, with Stop.
 */
export default function EmergencyCard({ emergency, screenCount, onShow, onStop, stopping }: {
  emergency: TvEmergency | null; screenCount: number; onShow: () => void; onStop: () => void; stopping?: boolean;
}) {
  const showing = !!emergency;
  return (
    <section
      role={showing ? 'alert' : undefined}
      className="flex flex-wrap items-center gap-[16px] p-[20px] rounded-[16px] bg-[var(--color-bg-danger-subtle)] border border-[#fbd5d5]"
    >
      <MaskIcon src="/icons/line/danger.svg" size={24} className="text-[var(--color-text-danger)]" />
      <div className="flex-[1_1_280px] min-w-0">
        <p className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-danger)]">
          {showing ? `Emergency message — showing on ${screenCount === 1 ? '1 screen' : `${screenCount} screens`}` : 'Emergency message'}
        </p>
        <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)] break-words">
          {showing
            ? `“${emergency.message}” · Since ${timeOf(emergency.startedAt)} · ${emergency.until ? `Until ${timeOf(emergency.until)}` : 'Until you stop it'}`
            : 'Shows on every screen straight away, over everything else — for fire alarms, Janazah or closures.'}
        </p>
      </div>
      {showing ? (
        <WebButton variant="danger" size="sm" onClick={onStop} isLoading={stopping}>Stop message</WebButton>
      ) : (
        <WebButton variant="danger" size="sm" onClick={onShow}>Show a message</WebButton>
      )}
    </section>
  );
}
