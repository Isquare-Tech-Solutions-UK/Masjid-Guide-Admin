'use client';

import { useEffect, useState } from 'react';
import type { Campaign } from '@/types';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import DateField from '@/components/ui/DateField';
import SelectField from '@/components/ui/SelectField';
import Checkbox from '@/components/ui/Checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { getDonationsReport, type DonationsReport } from '@/lib/api/campaigns';
import { messageOf } from '@/lib/api/errors';
import { count, dayLabel, moneyExact } from '@/lib/campaign-format';
import { downloadReportCsv, downloadReportPdf } from '@/lib/donations-report';
import { dayIso } from '@/lib/event-format';

interface DownloadReportModalProps {
  campaigns: Campaign[];
  /** Start on one campaign. */
  campaignId?: string;
  onClose: () => void;
  onDone: (message: string) => void;
}

type FileType = 'pdf' | 'csv';

function FileOption({ on, title, hint, onSelect }: { on: boolean; title: string; hint: string; onSelect: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onSelect}
      className={`flex-1 min-w-[200px] flex items-start gap-[12px] p-[14px] rounded-[12px] text-left border transition-colors
        ${on ? 'border-[1.5px] border-[var(--color-border-brand)] bg-[var(--color-bg-brand-subtle)]' : 'border-[var(--color-border-default)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)]'}`}
    >
      <span className={`mt-[2px] size-[20px] rounded-full shrink-0 flex items-center justify-center border-2 ${on ? 'border-[var(--color-bg-brand)]' : 'border-[var(--color-border-default)]'}`}>
        {on && <span className="size-[10px] rounded-full bg-[var(--color-bg-brand)]" />}
      </span>
      <span className="flex flex-col gap-[2px]">
        <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{title}</span>
        <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{hint}</span>
      </span>
    </button>
  );
}

function monthBounds(now = new Date()) {
  return { from: dayIso(new Date(now.getFullYear(), now.getMonth(), 1)), to: dayIso(new Date(now.getFullYear(), now.getMonth() + 1, 0)) };
}

/** Download successful donations as a PDF or CSV for the treasurer (Figma 06.06). */
export default function DownloadReportModal({ campaigns, campaignId = '', onClose, onDone }: DownloadReportModalProps) {
  const { masjid } = useAuth();
  const [from, setFrom] = useState(() => monthBounds().from);
  const [to, setTo] = useState(() => monthBounds().to);
  const [which, setWhich] = useState(campaignId);
  const [type, setType] = useState<FileType>('pdf');
  const [names, setNames] = useState(true);
  const [summary, setSummary] = useState<DonationsReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const badRange = to < from;

  useEffect(() => {
    if (badRange) return;
    let live = true;
    const t = setTimeout(() => {
      getDonationsReport({ from, to, campaignId: which || undefined, includeNames: false })
        .then((r) => live && setSummary(r))
        .catch(() => live && setSummary(null));
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [from, to, which, badRange]);

  const scope = which ? campaigns.find((c) => c.id === which)?.title ?? 'One campaign' : 'All campaigns';
  const period = `${dayLabel(from)} – ${dayLabel(to)}`;

  const download = async () => {
    if (badRange) return;
    setBusy(true);
    setError(null);
    try {
      const report = await getDonationsReport({ from, to, campaignId: which || undefined, includeNames: names });
      const meta = { masjidName: masjid?.name ?? 'Masjid', period, scope, slug: `${from}_${to}` };
      if (type === 'pdf') await downloadReportPdf(report, meta);
      else downloadReportCsv(report, meta);
      onDone(`Report downloaded · ${count(report.count)} donations`);
    } catch (e) {
      setError(messageOf(e, 'Could not make the report. Try again.'));
      setBusy(false);
    }
  };

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="md"
      title="Download a donations report"
      subtitle="Handy for your treasurer or the committee meeting."
      footerNote="Reports include only successful donations."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose} disabled={busy}>Cancel</WebButton>
          <WebButton onClick={download} isLoading={busy} disabled={busy || badRange}>Download report</WebButton>
        </>
      }
    >
      <div className="flex flex-col gap-[6px]">
        <div className="flex flex-col sm:flex-row gap-[16px]">
          <DateField label="From" value={from} onChange={setFrom} error={badRange ? ' ' : undefined} />
          <DateField label="To" value={to} onChange={setTo} min={from} error={badRange ? ' ' : undefined} />
        </div>
        {badRange && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]">The end date can’t be before the start date.</p>}
      </div>
      <SelectField
        label="Which campaigns"
        value={which}
        onChange={setWhich}
        options={[{ value: '', label: 'All campaigns' }, ...campaigns.map((c) => ({ value: c.id, label: c.title }))]}
      />
      <div className="flex flex-col gap-[8px]">
        <span className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">File type</span>
        <div role="radiogroup" aria-label="File type" className="flex flex-wrap gap-[12px]">
          <FileOption on={type === 'pdf'} title="PDF" hint="Easy to print or share on WhatsApp" onSelect={() => setType('pdf')} />
          <FileOption on={type === 'csv'} title="Spreadsheet (CSV)" hint="Opens in Excel or Google Sheets" onSelect={() => setType('csv')} />
        </div>
      </div>
      <Checkbox checked={names} onChange={setNames} label="Include donor names (anonymous donors always stay hidden)" />
      <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
        {badRange ? '—' : summary ? `${period} · ${count(summary.count)} donations · ${moneyExact(summary.total)}` : 'Counting donations…'}
      </p>
      {error && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
