'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Event } from '@/types';
import PageHeader from '@/components/ui/PageHeader';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import Toast from '@/components/ui/Toast';
import Skeleton from '@/components/ui/Skeleton';
import FilterTabs from '@/components/ui/FilterTabs';
import SearchField from '@/components/ui/SearchField';
import Pagination from '@/components/ui/Pagination';
import EventsTable from '@/components/events/EventsTable';
import EventsCalendar from '@/components/events/EventsCalendar';
import EventFormModal from '@/components/events/EventFormModal';
import EventDetailsModal from '@/components/events/EventDetailsModal';
import CancelEventModal from '@/components/events/CancelEventModal';
import DeleteDraftModal from '@/components/events/DeleteDraftModal';
import { getEventCounts, getEvents, type EventCounts, type PaginatedResponse } from '@/lib/api/events';
import { messageOf } from '@/lib/api/errors';
import { dayIso, effectiveStatus } from '@/lib/event-format';

type Filter = 'all' | 'published' | 'draft' | 'completed' | 'cancelled';
type View = 'list' | 'calendar';

const PAGE_SIZE = 8;
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'published', label: 'Published' },
  { key: 'draft', label: 'Draft' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];
// The calendar is for planning, so it leaves out what is over.
const CALENDAR_FILTERS: Filter[] = ['all', 'published', 'draft'];

type Dialog =
  | { kind: 'form'; event: Event | null }
  | { kind: 'details'; event: Event }
  | { kind: 'cancel'; event: Event }
  | { kind: 'delete'; event: Event }
  | null;

export default function EventsRoute() {
  return (
    <Suspense fallback={null}>
      <EventsRouter />
    </Suspense>
  );
}

/** Old links to ?tab=announcements now go to the announcements page. */
function EventsRouter() {
  const params = useSearchParams();
  const router = useRouter();
  const toAnnouncements = params.get('tab') === 'announcements';
  useEffect(() => {
    if (toAnnouncements) router.replace('/announcements');
  }, [toAnnouncements, router]);
  return toAnnouncements ? null : <EventsPage />;
}

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function ViewSwitch({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const item = (v: View, icon: string, label: string) => (
    <button
      type="button"
      aria-label={label}
      aria-pressed={view === v}
      title={label}
      onClick={() => onChange(v)}
      className={`p-[6px] rounded-[8px] transition-colors ${view === v ? 'bg-[var(--color-bg-surface)] text-[var(--color-text-brand)] shadow-[0px_2px_8px_rgba(13,13,18,0.05),0px_1px_2px_rgba(13,13,18,0.04)]' : 'text-[var(--color-icon-secondary)] hover:bg-[var(--color-bg-hover)]'}`}
    >
      <MaskIcon src={icon} size={18} />
    </button>
  );
  return (
    <div className="flex items-start gap-[2px] p-[4px] rounded-[12px] bg-[var(--color-bg-surface-subtle)]">
      {item('list', '/icons/events/menu.svg', 'List view')}
      {item('calendar', '/icons/events/element-3.svg', 'Calendar view')}
    </div>
  );
}

function EmptyState({ searching, onNew }: { searching: string | null; onNew: () => void }) {
  return (
    <div className="flex flex-col items-center gap-[12px] px-[24px] py-[56px] text-center">
      <span className="size-[48px] rounded-full bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)] flex items-center justify-center">
        <MaskIcon src={searching ? '/icons/events/search.svg' : '/icons/ui/calendar.svg'} size={24} />
      </span>
      <div className="flex flex-col gap-[4px]">
        <p className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">
          {searching ? `No events match “${searching}”` : 'No events here yet'}
        </p>
        <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
          {searching ? 'Try another word, or clear the search.' : 'Add your first event and it shows in the app, on your website and on the TV.'}
        </p>
      </div>
      <WebButton onClick={onNew}>
        <MaskIcon src="/icons/ui/plus.svg" size={16} />
        New event
      </WebButton>
    </div>
  );
}

function EventsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const query = useDebounced(search.trim(), 300);
  const [view, setView] = useState<View>(params.get('view') === 'calendar' ? 'calendar' : 'list');
  const [page, setPage] = useState(0);
  const [month, setMonth] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [list, setList] = useState<PaginatedResponse<Event> | null>(null);
  const [monthEvents, setMonthEvents] = useState<Event[] | null>(null);
  const [counts, setCounts] = useState<EventCounts | null>(null);
  const [upcoming, setUpcoming] = useState<Event[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(params.get('new') === '1' ? { kind: 'form', event: null } : null);
  const [toast, setToast] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const now = new Date();

  const status = filter === 'all' ? undefined : filter;

  useEffect(() => {
    let live = true;
    getEventCounts(query || undefined)
      .then((c) => live && setCounts(c))
      .catch(() => live && setCounts(null));
    getEvents({ upcoming: true, status: 'published', size: 5 })
      .then((r) => live && setUpcoming([...r.content].sort((a, b) => a.date.localeCompare(b.date))))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [query, reloadKey]);

  useEffect(() => {
    if (view !== 'list') return;
    let live = true;
    getEvents({ status, search: query || undefined, page, size: PAGE_SIZE })
      .then((r) => {
        if (!live) return;
        setList(r);
        setError(null);
      })
      .catch((e) => live && setError(messageOf(e, 'Could not load events.')));
    return () => {
      live = false;
    };
  }, [view, status, query, page, reloadKey]);

  useEffect(() => {
    if (view !== 'calendar') return;
    let live = true;
    const from = new Date(month.getFullYear(), month.getMonth(), -6);
    const to = new Date(month.getFullYear(), month.getMonth() + 1, 7);
    getEvents({ status, search: query || undefined, startDate: `${dayIso(from)}T00:00:00`, endDate: `${dayIso(to)}T23:59:59`, size: 500 })
      .then((r) => {
        if (!live) return;
        setMonthEvents(r.content);
        setError(null);
      })
      .catch((e) => live && setError(messageOf(e, 'Could not load events.')));
    return () => {
      live = false;
    };
  }, [view, status, query, month, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const finish = (message: string) => {
    setDialog(null);
    setToast(message);
    reload();
  };

  const closeDialog = () => {
    setDialog(null);
    if (params.get('new')) router.replace('/events', { scroll: false });
  };

  const changeView = (v: View) => {
    setView(v);
    if (v === 'calendar' && !CALENDAR_FILTERS.includes(filter)) setFilter('all');
  };

  const remove = (e: Event) => setDialog({ kind: effectiveStatus(e) === 'draft' ? 'delete' : 'cancel', event: e });

  const venues = useMemo(() => {
    const all = [...(list?.content ?? []), ...(monthEvents ?? []), ...upcoming].map((e) => e.venue?.trim()).filter(Boolean) as string[];
    return [...new Set(all)].slice(0, 20);
  }, [list, monthEvents, upcoming]);

  const options = FILTERS.filter((f) => view === 'list' || CALENDAR_FILTERS.includes(f.key)).map((f) => ({
    ...f,
    count: counts ? counts[f.key] : undefined,
  }));

  const loading = view === 'list' ? !list : !monthEvents;
  const empty = view === 'list' && list && list.content.length === 0;
  const newEvent = () => setDialog({ kind: 'form', event: null });

  return (
    <div className="flex flex-col gap-[24px]">
      <PageHeader
        eyebrow="Home / Events"
        title="Events"
        subtitle="Create and publish events. People are reminded 12 hours before each event starts."
        actions={
          <WebButton onClick={newEvent}>
            <MaskIcon src="/icons/ui/plus.svg" size={16} />
            New event
          </WebButton>
        }
      />

      <div className="flex flex-col rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] overflow-hidden">
        <div className="flex flex-wrap items-center gap-[12px] px-[20px] py-[16px]">
          <FilterTabs
            label="Event status"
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
            placeholder="Search events"
          />
          <ViewSwitch view={view} onChange={changeView} />
        </div>

        {error ? (
          <div className="flex flex-col items-center gap-[12px] px-[24px] py-[48px] text-center">
            <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{error}</p>
            <WebButton variant="secondary" onClick={reload}>Try again</WebButton>
          </div>
        ) : loading ? (
          <div className="flex flex-col gap-[12px] px-[20px] pb-[20px]">
            {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-[52px] w-full" />)}
          </div>
        ) : empty ? (
          <EmptyState searching={query || null} onNew={newEvent} />
        ) : view === 'list' && list ? (
          <>
            <EventsTable
              events={list.content}
              now={now}
              onView={(e) => setDialog({ kind: 'details', event: e })}
              onEdit={(e) => setDialog({ kind: 'form', event: e })}
              onRemove={remove}
            />
            <Pagination
              page={list.pagination.page}
              totalPages={list.pagination.totalPages}
              totalElements={list.pagination.totalElements}
              size={PAGE_SIZE}
              noun="events"
              onChange={setPage}
            />
          </>
        ) : (
          <EventsCalendar
            month={month}
            events={monthEvents ?? []}
            now={now}
            onMonthChange={setMonth}
            onOpen={(e) => setDialog({ kind: 'details', event: e })}
          />
        )}
      </div>

      {dialog?.kind === 'form' && (
        <EventFormModal
          isOpen
          key={dialog.event?.id ?? 'new'}
          event={dialog.event}
          upcoming={upcoming}
          venues={venues}
          onClose={closeDialog}
          onSaved={(m) => {
            if (params.get('new')) router.replace('/events', { scroll: false });
            finish(m);
          }}
        />
      )}
      {dialog?.kind === 'details' && (
        <EventDetailsModal
          event={dialog.event}
          onClose={closeDialog}
          onEdit={() => setDialog({ kind: 'form', event: dialog.event })}
          onRemove={() => remove(dialog.event)}
        />
      )}
      {dialog?.kind === 'cancel' && <CancelEventModal event={dialog.event} onClose={closeDialog} onDone={finish} />}
      {dialog?.kind === 'delete' && <DeleteDraftModal event={dialog.event} onClose={closeDialog} onDone={finish} />}
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
