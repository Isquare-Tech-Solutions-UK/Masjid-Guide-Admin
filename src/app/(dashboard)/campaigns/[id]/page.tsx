'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { Campaign, Donation } from '@/types';
import PageHeader from '@/components/ui/PageHeader';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import Toast from '@/components/ui/Toast';
import Skeleton from '@/components/ui/Skeleton';
import SearchField from '@/components/ui/SearchField';
import Pagination from '@/components/ui/Pagination';
import CampaignSummary from '@/components/donations/CampaignSummary';
import PayoutsCard from '@/components/donations/PayoutsCard';
import DonationsTable from '@/components/donations/DonationsTable';
import CampaignFormModal from '@/components/donations/CampaignFormModal';
import EndCampaignModal from '@/components/donations/EndCampaignModal';
import DeleteCampaignModal from '@/components/donations/DeleteCampaignModal';
import DownloadReportModal from '@/components/donations/DownloadReportModal';
import { getCampaignById, getCampaignDonations } from '@/lib/api/campaigns';
import type { PaginatedResponse } from '@/lib/api/events';
import { messageOf } from '@/lib/api/errors';
import { dayLabel, viewOf } from '@/lib/campaign-format';

const PAGE_SIZE = 10;

type Dialog = 'edit' | 'end' | 'delete' | 'report' | null;

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function subtitleOf(c: Campaign): string {
  const parts = [c.category];
  const view = viewOf(c);
  if (view === 'draft') parts.push(`Draft · starts ${dayLabel(c.startDate)}`);
  else if (c.publishedAt) parts.push(`Live since ${dayLabel(c.publishedAt.slice(0, 10))}`);
  else parts.push(`From ${dayLabel(c.startDate)}`);
  if (view === 'ended' && c.endedAt) parts.push(`Ended ${dayLabel(c.endedAt.slice(0, 10))}`);
  else if (view === 'completed' && c.endedAt) parts.push(`Completed ${dayLabel(c.endedAt.slice(0, 10))}`);
  else if (c.endDate) parts.push(`Ends ${dayLabel(c.endDate)}`);
  return parts.filter(Boolean).join(' · ');
}

/** One campaign: raised against goal, payouts and every donation (Figma 06.02). */
export default function CampaignDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [donations, setDonations] = useState<PaginatedResponse<Donation> | null>(null);
  const [search, setSearch] = useState('');
  const query = useDebounced(search.trim(), 300);
  const [page, setPage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const now = new Date();

  useEffect(() => {
    let on = true;
    getCampaignById(id)
      .then((c) => {
        if (!on) return;
        setCampaign(c);
        setError(null);
      })
      .catch((e) => on && setError(messageOf(e, 'Could not load this campaign.')));
    return () => {
      on = false;
    };
  }, [id, reloadKey]);

  useEffect(() => {
    let on = true;
    getCampaignDonations(id, { page, size: PAGE_SIZE, search: query || undefined })
      .then((r) => on && setDonations(r))
      .catch(() => on && setDonations({ content: [], pagination: { page: 0, size: PAGE_SIZE, totalElements: 0, totalPages: 0, hasNext: false, hasPrevious: false } }));
    return () => {
      on = false;
    };
  }, [id, page, query, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  const clearToast = useCallback(() => setToast(null), []);
  const finish = (message: string) => {
    setDialog(null);
    setToast(message);
    reload();
  };

  if (error) {
    return (
      <div className="flex flex-col items-center gap-[12px] px-[24px] py-[80px] text-center">
        <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{error}</p>
        <div className="flex gap-[12px]">
          <WebButton variant="secondary" onClick={() => router.push('/campaigns')}>Back to donations</WebButton>
          <WebButton onClick={reload}>Try again</WebButton>
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="flex flex-col gap-[24px]">
        <Skeleton className="h-[72px] w-[420px] max-w-full" />
        <Skeleton className="h-[200px] w-full" />
        <Skeleton className="h-[320px] w-full" />
      </div>
    );
  }

  const view = viewOf(campaign);
  const open = view === 'active' || view === 'draft';

  return (
    <div className="flex flex-col gap-[24px]">
      <PageHeader
        eyebrow={`Home / Donations / ${campaign.title}`}
        title={campaign.title}
        subtitle={subtitleOf(campaign)}
        actions={
          open ? (
            <>
              {view === 'active'
                ? <WebButton variant="secondary" onClick={() => setDialog('end')}>End campaign</WebButton>
                : <WebButton variant="secondary" onClick={() => setDialog('delete')}>Delete draft</WebButton>}
              <WebButton onClick={() => setDialog('edit')}>
                <MaskIcon src="/icons/line/edit.svg" size={16} />
                {view === 'draft' ? 'Finish & publish' : 'Edit campaign'}
              </WebButton>
            </>
          ) : (
            <WebButton variant="secondary" onClick={() => setDialog('report')}>Download report</WebButton>
          )
        }
      />

      <div className="flex flex-col xl:flex-row gap-[16px] items-stretch">
        <div className="flex-1 min-w-0"><CampaignSummary campaign={campaign} now={now} /></div>
        {view !== 'draft' && (
          <div className="xl:w-[360px] shrink-0">
            <PayoutsCard raised={Number(campaign.raisedAmount ?? 0)} feeCoveredPercent={campaign.feeCoveredPercent} />
          </div>
        )}
      </div>

      <div className="flex flex-col rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] overflow-hidden">
        <div className="flex flex-wrap items-center gap-[12px] px-[20px] py-[16px]">
          <p className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Donations</p>
          <div className="flex-1" />
          <SearchField
            className="w-full sm:w-[260px]"
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(0);
            }}
            placeholder="Search donors"
          />
          <WebButton variant="secondary" size="sm" onClick={() => setDialog('report')}>Export</WebButton>
        </div>
        {!donations ? (
          <div className="flex flex-col gap-[12px] px-[20px] pb-[20px]">
            {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[52px] w-full" />)}
          </div>
        ) : donations.content.length === 0 ? (
          <p className="px-[24px] py-[48px] text-center font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
            {query ? `No donors match “${query}”. Anonymous donors can’t be searched.` : view === 'draft' ? 'Donations show here once the campaign is live.' : 'No donations yet.'}
          </p>
        ) : (
          <>
            <DonationsTable donations={donations.content} now={now} />
            <Pagination
              page={donations.pagination.page}
              totalPages={donations.pagination.totalPages}
              totalElements={donations.pagination.totalElements}
              size={PAGE_SIZE}
              noun="donations"
              onChange={setPage}
            />
          </>
        )}
      </div>

      {dialog === 'edit' && <CampaignFormModal campaign={campaign} onClose={() => setDialog(null)} onSaved={(m) => finish(m)} />}
      {dialog === 'end' && <EndCampaignModal campaign={campaign} onClose={() => setDialog(null)} onDone={(m) => finish(m)} />}
      {dialog === 'delete' && (
        <DeleteCampaignModal campaign={campaign} onClose={() => setDialog(null)} onDone={() => router.push('/campaigns')} />
      )}
      {dialog === 'report' && (
        <DownloadReportModal campaigns={[campaign]} campaignId={campaign.id} onClose={() => setDialog(null)} onDone={finish} />
      )}
      <Toast message={toast} onDone={clearToast} />
    </div>
  );
}
