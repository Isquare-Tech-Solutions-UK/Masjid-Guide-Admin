'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import WebButton, { WebLinkButton } from '@/components/ui/WebButton';
import Skeleton from '@/components/ui/Skeleton';
import PrayerDayCard, { type PrayerKey } from '@/components/home/PrayerDayCard';
import StatCard from '@/components/home/StatCard';
import QuickAction from '@/components/home/QuickAction';
import DonationsChart from '@/components/home/DonationsChart';
import ComingUpItem from '@/components/home/ComingUpItem';
import CampaignTile from '@/components/home/CampaignTile';
import SetupChecklist, { type SetupStep } from '@/components/home/SetupChecklist';
import AddEventModal from '@/components/dashboard/AddEventModal';
import AddAnnouncementModal from '@/components/dashboard/AddAnnouncementModal';
import AddCampaignModal from '@/app/(dashboard)/campaigns/components/AddCampaignModal';
import UpdatePrayerTimeModal from '@/components/prayer-management/UpdatePrayerTimeModal';
import { useAuth } from '@/contexts/AuthContext';
import { getPrayerTimes } from '@/lib/api/prayer-times';
import { getEvents } from '@/lib/api/events';
import { getCampaigns } from '@/lib/api/campaigns';
import { getHomeSummary, getSettings, type HomeSummary } from '@/lib/api/settings';
import type { Campaign, Event } from '@/types';
import type { PrayerTimeResponse } from '@/types/prayer-times';
import type { MasjidSettingsResponse } from '@/types/settings';

const PRAYERS: { key: PrayerKey; label: string }[] = [
  { key: 'fajr', label: 'Fajr' },
  { key: 'sunrise', label: 'Sunrise' },
  { key: 'zuhr', label: 'Zuhr' },
  { key: 'asr', label: 'Asr' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isha', label: 'Isha' },
];

const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
const money = (n: number) => gbp.format(n);

function isoDay(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function minutesOf(time?: string): number | null {
  if (!time) return null;
  const [h, m] = time.split(':').map(Number);
  return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
}

/** Current = the last prayer whose Jama'ah (or start) has passed; next = the one after. Sunrise is never either. */
function currentAndNext(day: PrayerTimeResponse | null, now: Date): { current?: PrayerKey; next?: PrayerKey } {
  if (!day) return {};
  const mins = now.getHours() * 60 + now.getMinutes();
  const order = PRAYERS.map((p) => p.key).filter((k) => k !== 'sunrise');
  let current: PrayerKey | undefined;
  let next: PrayerKey | undefined;
  for (const key of order) {
    const p = day.prayers[key];
    const at = minutesOf(p?.athan);
    if (at === null) continue;
    if (at <= mins) current = key;
    else if (!next) next = key;
  }
  return { current, next };
}

const DISMISS_KEY = 'mg-home-setup-dismissed';

function loadHome() {
  const day = isoDay(new Date());
  return Promise.allSettled([
    getPrayerTimes({ startDate: day, endDate: day, size: 1 }),
    getHomeSummary(),
    getEvents({ upcoming: true, status: 'published', size: 3 }),
    getCampaigns({ size: 20 }),
    getSettings(),
  ] as const);
}

function readFlag(key: string): boolean {
  try { return localStorage.getItem(key) === '1'; } catch { return false; }
}

function writeFlag(key: string) {
  try { localStorage.setItem(key, '1'); } catch { /* storage blocked */ }
}

export default function HomePage() {
  const router = useRouter();
  const { user, masjid } = useAuth();
  const [now, setNow] = useState(() => new Date());
  const [today, setToday] = useState<PrayerTimeResponse | null>(null);
  const [summary, setSummary] = useState<HomeSummary | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [settings, setSettings] = useState<MasjidSettingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  // Bumped whenever this page writes one of its localStorage flags.
  const [flagsVersion, setFlagsVersion] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const load = useCallback(() => setReloadKey((k) => k + 1), []);
  const [modal, setModal] = useState<'event' | 'announcement' | 'campaign' | 'prayer' | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let alive = true;
    loadHome().then(([prayer, sum, evs, camps, sets]) => {
      if (!alive) return;
      if (prayer.status === 'fulfilled') setToday(prayer.value.content?.[0] ?? null);
      if (sum.status === 'fulfilled') setSummary(sum.value);
      if (evs.status === 'fulfilled') setEvents(evs.value.content ?? []);
      if (camps.status === 'fulfilled') setCampaigns((camps.value.content ?? []).filter((c) => c.status === 'active'));
      if (sets.status === 'fulfilled') setSettings(sets.value);
      setLoading(false);
    });
    return () => { alive = false; };
  }, [reloadKey]);

  // Only read once loaded (the page renders a skeleton before that), so the server render never needs storage.
  void flagsVersion;
  const setupDismissed = !loading && readFlag(`${DISMISS_KEY}:${masjid?.id}`);
  const sharedQr = !loading && readFlag(`mg-shared-qr:${masjid?.id}`);

  const { current, next } = useMemo(() => currentAndNext(today, now), [today, now]);
  const firstName = user?.fullName?.split(' ')[0];
  const masjidName = settings?.name ?? masjid?.name ?? 'your masjid';
  const dateLine = [
    now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    today?.hijriDay ?? today?.hijriDate, // hijriDate is only the day number; hijriDay is the full date
  ].filter(Boolean).join(' · ');

  const steps: SetupStep[] = (() => {
    const detailsDone = !!(settings?.address?.line1 && (settings?.contact?.phone || settings?.contact?.email));
    const timetableDone = !!today;
    const stripeDone = !!settings?.stripe?.connected;
    const list: SetupStep[] = [
      { key: 'details', title: 'Add your masjid details', todo: 'Name, address, contact details and services.', done: detailsDone, href: '/settings', action: 'Add details' },
      { key: 'timetable', title: 'Upload your prayer timetable', todo: 'Upload a file or type the times, and they show in the app straight away.', doneText: 'Today’s times are ready in the app.', done: timetableDone, href: '/prayer-management', action: 'Upload timetable', doneAction: 'View' },
      { key: 'donations', title: 'Connect donations', todo: 'Add your Stripe keys so people can give in the app. Funds go straight to your bank.', done: stripeDone, href: '/settings', action: 'Add Stripe keys' },
      { key: 'app', title: 'Set up your own app', todo: 'Connect your Apple and Google developer accounts — we do the rest.', done: false, href: '/settings', action: 'Start set-up' },
      {
        key: 'share', title: 'Share your website', todo: 'Get a QR code and link for your notice board and WhatsApp groups.', done: sharedQr, href: '/settings', action: 'Get QR code', doneAction: 'View',
        onAction: () => { writeFlag(`mg-shared-qr:${masjid?.id}`); setFlagsVersion((v) => v + 1); },
      },
    ];
    const firstTodo = list.find((s) => !s.done);
    if (firstTodo) firstTodo.primary = true;
    return list;
  })();

  // First run until the masjid's details, timetable and donations are in.
  const coreDone = steps.slice(0, 3).every((s) => s.done);
  const showFirstRun = !loading && settings !== null && !coreDone && !setupDismissed;

  const dismissSetup = () => {
    writeFlag(`${DISMISS_KEY}:${masjid?.id}`);
    setFlagsVersion((v) => v + 1);
  };

  const modals = (
    <>
      <AddEventModal isOpen={modal === 'event'} onClose={() => { setModal(null); load(); }} />
      <AddAnnouncementModal isOpen={modal === 'announcement'} onClose={() => { setModal(null); router.push('/events?tab=announcements'); }} />
      <AddCampaignModal isOpen={modal === 'campaign'} onClose={() => { setModal(null); load(); }} />
      {modal === 'prayer' && (
        <UpdatePrayerTimeModal prayerTime={null} onClose={() => setModal(null)} onSuccess={() => { setModal(null); load(); }} />
      )}
    </>
  );

  if (showFirstRun) {
    return (
      <div className="flex flex-col gap-[24px]">
        <PageHeader
          eyebrow="Home"
          title="Welcome to Masjid Guide"
          subtitle={`Let’s get ${masjidName} ready for your community. Most masjids finish in about 10 minutes.`}
          actions={<WebButton variant="secondary" onClick={dismissSetup}>Skip to Home</WebButton>}
        />
        <div className="flex flex-wrap lg:flex-nowrap items-start gap-[16px]">
          <SetupChecklist steps={steps} />
          <aside className="w-full lg:w-[380px] shrink-0 flex flex-col gap-[8px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
            <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Need a hand?</h2>
            <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
              Our volunteer team can set things up with you over a short call — free of charge.
            </p>
            <WebLinkButton href="https://masjidguide.com" external variant="secondary" size="sm" className="self-start">
              Book a setup call
            </WebLinkButton>
          </aside>
        </div>
        {modals}
      </div>
    );
  }

  const d = summary?.donations;
  const monthName = now.toLocaleDateString('en-GB', { month: 'long' });
  const lastMonthName = new Date(now.getFullYear(), now.getMonth() - 1, 1).toLocaleDateString('en-GB', { month: 'long' });
  const donationDelta = d && d.lastMonth > 0 ? Math.round(((d.thisMonth - d.lastMonth) / d.lastMonth) * 100) : null;
  const reach = summary?.announcementReach;
  const reachDelta = reach?.last30Days != null && reach.previous30Days != null
    ? Math.round((reach.last30Days - reach.previous30Days) * 100) : null;
  const last30 = d ? d.last30Days.reduce((s, x) => s + x.total, 0) : 0;
  const nextPrayer = next ? today?.prayers[next] : undefined;
  const totalRaised = campaigns.reduce((s, c) => s + (c.raisedAmount ?? 0), 0);

  return (
    <div className="flex flex-col gap-[24px]">
      <PageHeader
        eyebrow="Home"
        title={firstName ? `Assalamu alaikum, ${firstName}` : 'Assalamu alaikum'}
        subtitle={`${dateLine} · Here’s what’s happening at ${masjidName} today.`}
      />

      <Card
        title="Today’s prayer times"
        subtitle={nextPrayer && next
          ? `Next: ${PRAYERS.find((p) => p.key === next)?.label} — Adhan ${nextPrayer.athan}${nextPrayer.jamah ? ` · Jama’ah ${nextPrayer.jamah}` : ''}`
          : today ? 'All of today’s prayers have started.' : undefined}
        action={<WebLinkButton href="/prayer-management" variant="ghost" size="sm">Edit times</WebLinkButton>}
      >
        {loading ? (
          <Skeleton className="h-[140px] w-full rounded-[16px]" />
        ) : today ? (
          <div className="flex flex-wrap gap-[12px]">
            {PRAYERS.map(({ key, label }) => {
              const p = today.prayers[key];
              return (
                <PrayerDayCard
                  key={key}
                  prayer={key}
                  label={label}
                  main={key === 'sunrise' ? '—' : p?.jamah || p?.athan || '—'}
                  begins={p?.athan ?? '—'}
                  state={key === current ? 'current' : key === next ? 'next' : 'normal'}
                />
              );
            })}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-[12px] p-[16px] rounded-[16px] bg-[var(--color-bg-canvas)]">
            <p className="flex-1 font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
              There are no prayer times for today yet. Add them and they show in the app straight away.
            </p>
            <WebButton size="sm" onClick={() => setModal('prayer')}>Add today’s times</WebButton>
          </div>
        )}
      </Card>

      <div className="flex flex-wrap gap-[16px]">
        <StatCard
          icon="/icons/home/wallet.svg"
          label={`Donations · ${monthName}`}
          value={d ? money(d.thisMonth) : '—'}
          delta={donationDelta !== null ? `${donationDelta >= 0 ? '+' : ''}${donationDelta}%` : undefined}
          note={donationDelta !== null ? `vs ${lastMonthName}` : d ? `${d.giftsLast30Days} gifts in 30 days` : undefined}
        />
        <StatCard
          icon="/icons/home/calendar-line.svg"
          label="Upcoming events"
          value={summary ? String(summary.events.upcoming) : '—'}
          delta={summary ? String(summary.events.nextSevenDays) : undefined}
          note={summary ? 'in the next 7 days' : undefined}
        />
        <StatCard
          icon="/icons/nav/announcements.svg"
          label="Announcement reach"
          value={reach?.last30Days != null ? `${Math.round(reach.last30Days * 100)}%` : '—'}
          delta={reachDelta !== null ? `${reachDelta >= 0 ? '+' : ''}${reachDelta} pts` : undefined}
          note={reach?.last30Days != null ? 'opened within 24 h' : reach && reach.devices === 0 ? 'No phones have the app yet' : 'No announcements in 30 days'}
        />
      </div>

      <div className="flex flex-wrap gap-[16px]">
        <QuickAction icon="/icons/nav/salah.svg" title="Update prayer times" hint="Daily, Jumu’ah or CSV" onClick={() => setModal('prayer')} />
        <QuickAction icon="/icons/nav/announcements.svg" title="Post an announcement" hint="Sends a push instantly" onClick={() => setModal('announcement')} />
        <QuickAction icon="/icons/home/calendar-line.svg" title="Create an event" hint="Reminds people 12 h before" onClick={() => setModal('event')} />
        <QuickAction icon="/icons/nav/charity.svg" title="Start a donation campaign" hint="Raise money in the app" onClick={() => setModal('campaign')} />
      </div>

      <div className="flex flex-wrap xl:flex-nowrap items-start gap-[16px]">
        <Card
          className="flex-1 w-full"
          title="Donations, last 30 days"
          subtitle={d ? `${money(last30)} from ${d.giftsLast30Days} ${d.giftsLast30Days === 1 ? 'gift' : 'gifts'}${d.coveredFeeShare != null ? ` · ${Math.round(d.coveredFeeShare * 100)}% covered the processing fee` : ''}` : undefined}
          action={<WebLinkButton href="/campaigns" variant="ghost" size="sm">Export</WebLinkButton>}
        >
          {d ? <DonationsChart days={d.last30Days} formatMoney={money} /> : <Skeleton className="h-[230px] w-full rounded-[12px]" />}
        </Card>

        <Card
          className="w-full xl:w-[420px] xl:shrink-0"
          gap="sm"
          title="Coming up"
          action={<WebLinkButton href="/events" variant="ghost" size="sm">All events</WebLinkButton>}
        >
          {events.length === 0 ? (
            <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)] py-[8px]">
              {loading ? 'Loading…' : 'Nothing planned yet. Events you add show here and in the app.'}
            </p>
          ) : (
            events.map((e) => {
              const start = new Date(e.isoDate ?? e.date);
              const end = e.endDate ? new Date(e.endDate) : null;
              const isToday = isoDay(start) === isoDay(now);
              const time = (x: Date) => x.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
              return (
                <ComingUpItem
                  key={e.id}
                  day={String(start.getDate())}
                  month={start.toLocaleDateString('en-GB', { month: 'short' })}
                  title={e.title}
                  when={`${isToday ? 'Today' : start.toLocaleDateString('en-GB', { weekday: 'short' })} · ${time(start)}${end ? ` – ${time(end)}` : ''}`}
                  ongoing={start <= now && (!end || end >= now)}
                  onClick={() => router.push('/events')}
                />
              );
            })
          )}
        </Card>
      </div>

      <Card
        title="Donation campaigns"
        subtitle={campaigns.length ? `${campaigns.length} live in the app · ${money(totalRaised)} raised in total` : undefined}
        action={<WebLinkButton href="/campaigns" variant="ghost" size="sm">Manage</WebLinkButton>}
      >
        {campaigns.length === 0 ? (
          <div className="flex flex-wrap items-center gap-[12px] p-[16px] rounded-[16px] bg-[var(--color-bg-canvas)]">
            <p className="flex-1 font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
              {loading ? 'Loading…' : 'No campaigns are live. Start one and people can give in the app.'}
            </p>
            {!loading && <WebButton size="sm" variant="secondary" onClick={() => setModal('campaign')}>Start a campaign</WebButton>}
          </div>
        ) : (
          <div className="flex flex-wrap gap-[16px]">
            {campaigns.slice(0, 3).map((c) => {
              const pct = c.goalAmount > 0 ? Math.min(100, Math.round((c.raisedAmount / c.goalAmount) * 100)) : 0;
              const end = c.endDate ? new Date(c.endDate) : null;
              const daysLeft = end ? Math.ceil((end.getTime() - now.getTime()) / 86_400_000) : null;
              return (
                <CampaignTile
                  key={c.id}
                  href={`/campaigns/${c.id}`}
                  category={c.category}
                  title={c.title}
                  raised={money(c.raisedAmount)}
                  goal={money(c.goalAmount)}
                  pct={pct}
                  raisedValue={c.raisedAmount}
                  goalValue={c.goalAmount}
                  footnote={daysLeft === null ? 'No end date' : daysLeft > 0 ? `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left` : 'Ends today'}
                />
              );
            })}
          </div>
        )}
      </Card>

      {modals}
    </div>
  );
}
