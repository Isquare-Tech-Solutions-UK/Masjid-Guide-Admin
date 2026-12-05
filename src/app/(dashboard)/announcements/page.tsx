'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Announcement } from '@/types';
import PageHeader from '@/components/ui/PageHeader';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import Toast from '@/components/ui/Toast';
import Skeleton from '@/components/ui/Skeleton';
import FilterTabs from '@/components/ui/FilterTabs';
import SearchField from '@/components/ui/SearchField';
import Pagination from '@/components/ui/Pagination';
import AnnouncementsTable from '@/components/announcements/AnnouncementsTable';
import AnnouncementFormModal from '@/components/announcements/AnnouncementFormModal';
import ScheduledAnnouncementModal from '@/components/announcements/ScheduledAnnouncementModal';
import SentAnnouncementModal from '@/components/announcements/SentAnnouncementModal';
import RemoveWebTvModal from '@/components/announcements/RemoveWebTvModal';
import DeleteAnnouncementModal from '@/components/announcements/DeleteAnnouncementModal';
import {
  getAnnouncementCounts,
  getAnnouncements,
  setAnnouncementWebsiteAndTv,
  type AnnouncementCounts,
} from '@/lib/api/announcements';
import type { PaginatedResponse } from '@/lib/api/events';
import { getHomeSummary } from '@/lib/api/settings';
import { messageOf } from '@/lib/api/errors';

type Filter = 'all' | 'sent' | 'scheduled' | 'draft';

const PAGE_SIZE = 8;
const UNDO_MS = 10_000;
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'sent', label: 'Sent' },
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'draft', label: 'Draft' },
];

type Dialog =
  | { kind: 'form'; draft: Announcement | null; followUpOf: Announcement | null }
  | { kind: 'scheduled'; announcement: Announcement }
  | { kind: 'sent'; announcement: Announcement }
  | { kind: 'remove'; announcement: Announcement }
  | { kind: 'delete'; announcement: Announcement }
  | null;

type ToastState = { message: string; action?: { label: string; onClick: () => void }; duration?: number } | null;

export default function AnnouncementsRoute() {
  return (
    <Suspense fallback={null}>
      <AnnouncementsPage />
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
        <MaskIcon src={searching ? '/icons/events/search.svg' : '/icons/nav/announcements.svg'} size={24} />
      </span>
      <div className="flex flex-col gap-[4px]">
        <p className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">
          {searching ? `No announcements match “${searching}”` : 'No announcements yet'}
        </p>
        <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
          {searching ? 'Try another word, or clear the search.' : 'Send your first one and it reaches the app, your website and the TV.'}
        </p>
      </div>
      <WebButton onClick={onNew}>
        <MaskIcon src="/icons/ui/plus.svg" size={16} />
        New announcement
      </WebButton>
    </div>
  );
}

function AnnouncementsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const query = useDebounced(search.trim(), 300);
  const [page, setPage] = useState(0);
  const [list, setList] = useState<PaginatedResponse<Announcement> | null>(null);
  const [counts, setCounts] = useState<AnnouncementCounts | null>(null);
  const [recent, setRecent] = useState<Announcement[]>([]);
  const [devices, setDevices] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(
    params.get('new') === '1' ? { kind: 'form', draft: null, followUpOf: null } : null,
  );
  const [toast, setToast] = useState<ToastState>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const now = new Date();

  useEffect(() => {
    let live = true;
    getHomeSummary()
      .then((s) => live && setDevices(s.announcementReach?.devices ?? null))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    let live = true;
    getAnnouncementCounts(query || undefined)
      .then((c) => live && setCounts(c))
      .catch(() => live && setCounts(null));
    getAnnouncements({ status: 'sent', size: 3 })
      .then((r) => live && setRecent(r.content))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [query, reloadKey]);

  useEffect(() => {
    let live = true;
    getAnnouncements({ status: filter === 'all' ? undefined : filter, search: query || undefined, page, size: PAGE_SIZE })
      .then((r) => {
        if (!live) return;
        setList(r);
        setError(null);
      })
      .catch((e) => live && setError(messageOf(e, 'Could not load announcements.')));
    return () => {
      live = false;
    };
  }, [filter, query, page, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  const clearToast = useCallback(() => setToast(null), []);

  const clearNewParam = () => {
    if (params.get('new')) router.replace('/announcements', { scroll: false });
  };

  const closeDialog = () => {
    setDialog(null);
    clearNewParam();
  };

  const finish = (message: string, sent?: Announcement) => {
    setDialog(null);
    clearNewParam();
    setToast({
      message,
      action: sent ? { label: 'View', onClick: () => setDialog({ kind: 'sent', announcement: sent }) } : undefined,
    });
    reload();
  };

  const open = (a: Announcement) => {
    if (a.status === 'sent') setDialog({ kind: 'sent', announcement: a });
    else if (a.status === 'scheduled') setDialog({ kind: 'scheduled', announcement: a });
    else setDialog({ kind: 'form', draft: a, followUpOf: null });
  };

  const edit = (a: Announcement) =>
    a.status === 'scheduled' ? setDialog({ kind: 'scheduled', announcement: a }) : setDialog({ kind: 'form', draft: a, followUpOf: null });

  const removed = (a: Announcement, was: { showOnWebsite: boolean; showOnTv: boolean }) => {
    setDialog(null);
    reload();
    setToast({
      message: 'Removed from website & TV · Still in the app',
      duration: UNDO_MS,
      action: {
        label: 'Undo',
        onClick: () => {
          setAnnouncementWebsiteAndTv(a.id, was)
            .then(() => {
              setToast({ message: 'Back on the website & TV' });
              reload();
            })
            .catch((e) => setToast({ message: messageOf(e, 'Could not undo. Try again.') }));
        },
      },
    });
  };

  const options = FILTERS.map((f) => ({ ...f, count: counts ? counts[f.key] : undefined }));
  const newAnnouncement = () => setDialog({ kind: 'form', draft: null, followUpOf: null });
  const empty = list && list.content.length === 0;

  return (
    <div className="flex flex-col gap-[24px]">
      <PageHeader
        eyebrow="Home / Announcements"
        title="Announcements"
        subtitle="Send news to the app, website and Masjid TV — now or later."
        actions={
          <WebButton onClick={newAnnouncement}>
            <MaskIcon src="/icons/ui/plus.svg" size={16} />
            New announcement
          </WebButton>
        }
      />

      <div className="flex flex-col rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] overflow-hidden">
        <div className="flex flex-wrap items-center gap-[12px] px-[20px] py-[16px]">
          <FilterTabs
            label="Announcement status"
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
            placeholder="Search announcements"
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
          <EmptyState searching={query || null} onNew={newAnnouncement} />
        ) : (
          <>
            <AnnouncementsTable
              announcements={list.content}
              now={now}
              onView={open}
              onEdit={edit}
              onDelete={(a) => setDialog({ kind: 'delete', announcement: a })}
            />
            <Pagination
              page={list.pagination.page}
              totalPages={list.pagination.totalPages}
              totalElements={list.pagination.totalElements}
              size={PAGE_SIZE}
              noun="announcements"
              onChange={setPage}
            />
          </>
        )}
      </div>

      {dialog?.kind === 'form' && (
        <AnnouncementFormModal
          key={dialog.draft?.id ?? dialog.followUpOf?.id ?? 'new'}
          draft={dialog.draft}
          followUpOf={dialog.followUpOf}
          recent={recent}
          devices={devices}
          onClose={closeDialog}
          onSaved={finish}
        />
      )}
      {dialog?.kind === 'scheduled' && (
        <ScheduledAnnouncementModal
          announcement={dialog.announcement}
          devices={devices}
          onClose={closeDialog}
          onSaved={finish}
          onDelete={() => setDialog({ kind: 'delete', announcement: dialog.announcement })}
        />
      )}
      {dialog?.kind === 'sent' && (
        <SentAnnouncementModal
          announcement={dialog.announcement}
          onClose={closeDialog}
          onFollowUp={() => setDialog({ kind: 'form', draft: null, followUpOf: dialog.announcement })}
          onRemoveWebTv={() => setDialog({ kind: 'remove', announcement: dialog.announcement })}
        />
      )}
      {dialog?.kind === 'remove' && (
        <RemoveWebTvModal announcement={dialog.announcement} onClose={closeDialog} onDone={(was) => removed(dialog.announcement, was)} />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteAnnouncementModal announcement={dialog.announcement} onClose={closeDialog} onDone={(m) => finish(m)} />
      )}
      <Toast message={toast?.message ?? null} action={toast?.action} duration={toast?.duration} onDone={clearToast} />
    </div>
  );
}
