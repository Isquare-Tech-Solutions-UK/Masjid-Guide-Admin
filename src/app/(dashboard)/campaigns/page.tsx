'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Campaign } from '@/types';
import PageHeader from '@/components/ui/PageHeader';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import Toast from '@/components/ui/Toast';
import Skeleton from '@/components/ui/Skeleton';
import FilterTabs from '@/components/ui/FilterTabs';
import SearchField from '@/components/ui/SearchField';
import Pagination from '@/components/ui/Pagination';
import StatCard from '@/components/home/StatCard';
import CampaignsTable from '@/components/donations/CampaignsTable';
import CampaignFormModal from '@/components/donations/CampaignFormModal';
import EndCampaignModal from '@/components/donations/EndCampaignModal';
import DeleteCampaignModal from '@/components/donations/DeleteCampaignModal';
import DownloadReportModal from '@/components/donations/DownloadReportModal';
import {
  getCampaignCounts, getCampaignStats, getCampaigns,
  type CampaignCounts, type CampaignFilter, type CampaignStats,
} from '@/lib/api/campaigns';
import type { PaginatedResponse } from '@/lib/api/events';
import { messageOf } from '@/lib/api/errors';
import { count, delta, money, monthName, viewOf } from '@/lib/campaign-format';

type Filter = 'all' | CampaignFilter;

const PAGE_SIZE = 6;
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'draft', label: 'Draft' },
  { key: 'completed', label: 'Completed' },
  { key: 'ended', label: 'Ended' },
];

type Dialog =
  | { kind: 'form'; campaign: Campaign | null }
  | { kind: 'end'; campaign: Campaign }
  | { kind: 'delete'; campaign: Campaign }
  | { kind: 'report' }
  | null;

export default function DonationsRoute() {
  return (
    <Suspense fallback={null}>
      <DonationsPage />
    </Suspense>
  );
}

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function EmptyState({ searching, onNew }: { searching: string | null; onNew: () => void }) {
  return (
    <div className="flex flex-col items-center gap-[12px] px-[24px] py-[56px] text-center">
      <span className="size-[48px] rounded-full bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)] flex items-center justify-center">
        <MaskIcon src={searching ? '/icons/events/search.svg' : '/icons/donations/charity.svg'} size={24} />
      </span>
      <div className="flex flex-col gap-[4px]">
        <p className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">
          {searching ? `No campaigns match “${searching}”` : 'No campaigns here yet'}
        </p>
        <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
          {searching ? 'Try another word, or clear the search.' : 'Start one and people can give in the app, on your website and from the TV.'}
        </p>
      </div>
      <WebButton onClick={onNew}>
        <MaskIcon src="/icons/ui/plus.svg" size={16} />
        New campaign
      </WebButton>
    </div>
  );
}

function DonationsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const query = useDebounced(search.trim(), 300);
  const [page, setPage] = useState(0);
  const [list, setList] = useState<PaginatedResponse<Campaign> | null>(null);
  const [counts, setCounts] = useState<CampaignCounts | null>(null);
  const [stats, setStats] = useState<CampaignStats | null>(null);
  const [live, setLive] = useState<Campaign[]>([]);
  const [all, setAll] = useState<Campaign[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(params.get('new') === '1' ? { kind: 'form', campaign: null } : null);
  const [toast, setToast] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const now = new Date();
  const month = monthName(now);
  const lastMonth = monthName(new Date(now.getFullYear(), now.getMonth() - 1, 1));

  useEffect(() => {
    let on = true;
    getCampaignStats().then((s) => on && setStats(s)).catch(() => undefined);
    getCampaigns({ status: 'active', size: 3 }).then((r) => on && setLive(r.content)).catch(() => undefined);
    getCampaigns({ size: 100 }).then((r) => on && setAll(r.content)).catch(() => undefined);
    return () => {
      on = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    let on = true;
    getCampaignCounts(query || undefined).then((c) => on && setCounts(c)).catch(() => on && setCounts(null));
    return () => {
      on = false;
    };
  }, [query, reloadKey]);

  useEffect(() => {
    let on = true;
    getCampaigns({ status: filter === 'all' ? undefined : filter, search: query || undefined, page, size: PAGE_SIZE })
      .then((r) => {
        if (!on) return;
        setList(r);
        setError(null);
      })
      .catch((e) => on && setError(messageOf(e, 'Could not load campaigns.')));
    return () => {
      on = false;
    };
  }, [filter, query, page, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  const clearToast = useCallback(() => setToast(null), []);

  const closeDialog = () => {
    setDialog(null);
    if (params.get('new')) router.replace('/campaigns', { scroll: false });
  };

  const finish = (message: string) => {
    closeDialog();
    setToast(message);
    reload();
  };

  const remove = (c: Campaign) => setDialog({ kind: viewOf(c) === 'draft' ? 'delete' : 'end', campaign: c });
  const newCampaign = () => setDialog({ kind: 'form', campaign: null });
  const options = FILTERS.map((f) => ({ ...f, count: counts ? counts[f.key] : undefined }));
  const empty = list && list.content.length === 0;
  const ending = stats?.endingThisMonth ?? 0;

  return (
    <div className="flex flex-col gap-[24px]">
      <PageHeader
        eyebrow="Home / Donations"
        title="Donations"
        subtitle="Raise funds for masjid projects and community causes. Live campaigns show in the app, website and TV."
        actions={
          <>
            <WebButton variant="secondary" onClick={() => setDialog({ kind: 'report' })}>Download report</WebButton>
            <WebButton onClick={newCampaign}>
              <MaskIcon src="/icons/ui/plus.svg" size={16} />
              New campaign
            </WebButton>
          </>
        }
      />

      <div className="flex flex-wrap gap-[16px]">
        <StatCard
          icon="/icons/donations/wallet.svg"
          label={`Raised in ${month}`}
          value={stats ? money(stats.raisedThisMonth) : '—'}
          delta={delta(stats?.raisedThisMonth, stats?.raisedLastMonth) ?? undefined}
          note={delta(stats?.raisedThisMonth, stats?.raisedLastMonth) ? `vs ${lastMonth}` : undefined}
        />
        <StatCard
          icon="/icons/donations/chart.svg"
          label="Raised all time"
          value={stats ? money(stats.totalRaised) : '—'}
          delta={stats ? count(stats.donationCount ?? stats.totalDonors) : undefined}
          note={stats ? 'donations' : undefined}
        />
        <StatCard
          icon="/icons/donations/charity.svg"
          label="Live campaigns"
          value={stats ? count(stats.liveCampaigns ?? stats.activeCampaigns) : '—'}
          delta={ending ? String(ending) : undefined}
          note={stats ? (ending ? 'ends this month' : 'none end this month') : undefined}
        />
        <StatCard
          icon="/icons/donations/people.svg"
          label={`Donors in ${month}`}
          value={stats?.donorsThisMonth !== undefined ? count(stats.donorsThisMonth) : '—'}
          delta={delta(stats?.donorsThisMonth, stats?.donorsLastMonth) ?? undefined}
          note={delta(stats?.donorsThisMonth, stats?.donorsLastMonth) ? `vs ${lastMonth}` : undefined}
        />
      </div>

      <div className="flex flex-col rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] overflow-hidden">
        <div className="flex flex-wrap items-center gap-[12px] px-[20px] py-[16px]">
          <FilterTabs
            label="Campaign status"
            options={options}
            active={filter}
            onChange={(f) => {
              setFilter(f);
              setPage(0);
            }}
          />
          <div className="flex-1" />
          <SearchField
            className="w-full sm:w-[260px]"
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(0);
            }}
            placeholder="Search campaigns"
          />
        </div>

        {error ? (
          <div className="flex flex-col items-center gap-[12px] px-[24px] py-[48px] text-center">
            <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{error}</p>
            <WebButton variant="secondary" onClick={reload}>Try again</WebButton>
          </div>
        ) : !list ? (
          <div className="flex flex-col gap-[12px] px-[20px] pb-[20px]">
            {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-[52px] w-full" />)}
          </div>
        ) : empty ? (
          <EmptyState searching={query || null} onNew={newCampaign} />
        ) : (
          <>
            <CampaignsTable
              campaigns={list.content}
              now={now}
              onView={(c) => router.push(`/campaigns/${c.id}`)}
              onEdit={(c) => setDialog({ kind: 'form', campaign: c })}
              onRemove={remove}
            />
            <Pagination
              page={list.pagination.page}
              totalPages={list.pagination.totalPages}
              totalElements={list.pagination.totalElements}
              size={PAGE_SIZE}
              noun="campaigns"
              onChange={setPage}
            />
          </>
        )}
      </div>

      {dialog?.kind === 'form' && (
        <CampaignFormModal
          key={dialog.campaign?.id ?? 'new'}
          campaign={dialog.campaign}
          others={live}
          raisedSoFar={stats?.totalRaised ?? null}
          donationsSoFar={stats?.donationCount ?? null}
          onClose={closeDialog}
          onSaved={(m) => finish(m)}
        />
      )}
      {dialog?.kind === 'end' && <EndCampaignModal campaign={dialog.campaign} onClose={closeDialog} onDone={(m) => finish(m)} />}
      {dialog?.kind === 'delete' && <DeleteCampaignModal campaign={dialog.campaign} onClose={closeDialog} onDone={finish} />}
      {dialog?.kind === 'report' && <DownloadReportModal campaigns={all} onClose={closeDialog} onDone={finish} />}
      <Toast message={toast} onDone={clearToast} />
    </div>
  );
}
