import type { ReactNode } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';
import PlanBadge from '@/components/ui/PlanBadge';
import StatusTag, { type StatusTone } from '@/components/ui/StatusTag';
import WebButton, { WebLinkButton } from '@/components/ui/WebButton';
import { SETUP_CALL_URL, TV_ADDRESS, brandColourName, screenLineShort, screensBadge, themeName, websitePublished } from '@/lib/channels';
import { APPLICATION_PLAN, colourSetsOnPlan, plansFrom, themesOnPlan, type Plan } from '@/lib/plans';
import { siteTheme } from '@/lib/site-themes';
import type { ChannelsApp, ChannelsWebsite, TvScreen } from '@/types/channels';

interface Fact {
  text: string;
  /** A problem to fix: red, with the warning icon. */
  warning?: boolean;
}

interface ProductCardProps {
  icon: string;
  title: string;
  subtitle: string;
  status: { label: string; tone: StatusTone };
  facts: Fact[];
  /** The plans this product is on. */
  includedIn: Plan[];
  plan: Plan;
  actions: ReactNode;
}

/** One of the three Overview cards (Figma 09.01/09.02 "Products"). */
function ProductCard({ icon, title, subtitle, status, facts, includedIn, plan, actions }: ProductCardProps) {
  return (
    <section className="flex-[1_1_320px] min-w-0 flex flex-col gap-[16px] p-[24px] rounded-[16px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <div className="flex items-center gap-[12px]">
        <span className="size-[44px] shrink-0 rounded-[12px] bg-[var(--color-bg-brand-subtle)] flex items-center justify-center text-[var(--color-text-brand)]">
          <MaskIcon src={icon} size={22} />
        </span>
        <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
          <h2 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">{title}</h2>
          <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{subtitle}</p>
        </div>
        <StatusTag tone={status.tone} label={status.label} />
      </div>
      <ul className="flex flex-col gap-[10px]">
        {facts.map((f, i) => (
          <li key={i} className="flex items-start gap-[8px]">
            <MaskIcon
              src={f.warning ? '/icons/ui/danger.svg' : '/icons/access/check-16.svg'}
              size={16}
              className={`mt-[1px] shrink-0 ${f.warning ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-primary)]'}`}
            />
            <span className={`flex-1 min-w-0 break-words font-inter text-[13px] leading-[18px] ${f.warning ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-primary)]'}`}>{f.text}</span>
          </li>
        ))}
      </ul>
      <div className="flex-1" />
      <div className="flex flex-wrap items-center gap-[6px] pt-[14px] border-t border-[var(--color-border-default)]">
        <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)]">Included in</span>
        {includedIn.map((p) => <PlanBadge key={p} plan={p} />)}
        {!includedIn.includes(plan) && <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">· not on your plan</span>}
      </div>
      <div className="flex flex-wrap items-center gap-[8px]">{actions}</div>
    </section>
  );
}

const APP_STATUS: Record<ChannelsApp['status'], { label: string; tone: StatusTone }> = {
  not_started: { label: 'Set up with our team', tone: 'draft' },
  in_review: { label: 'In review', tone: 'ongoing' },
  live: { label: 'Live', tone: 'live' },
};

export function ApplicationCard({ app, plan, onManage, onShare }: { app: ChannelsApp; plan: Plan; onManage: () => void; onShare: () => void }) {
  const colour = `${brandColourName(app.brandColour).toLowerCase()} brand colour`;
  const version = app.version ? `Version ${app.version} · ${colour}` : `${colour.charAt(0).toUpperCase()}${colour.slice(1)}`;
  const facts: Fact[] = app.status === 'not_started'
    ? [
      { text: 'Your own app, in your masjid’s name' },
      { text: 'Our team publishes it on the App Store and Google Play' },
      { text: 'Book a short call to get started' },
    ]
    : app.status === 'in_review'
      ? [
        { text: 'With Apple and Google for review' },
        { text: 'It usually takes a few days' },
        { text: version },
      ]
      : [
        { text: 'On the App Store and Google Play' },
        { text: `${app.installs.toLocaleString('en-GB')} ${app.installs === 1 ? 'person has' : 'people have'} it` },
        { text: version },
      ];
  return (
    <ProductCard
      icon="/icons/access/mobile.svg"
      title="Application"
      subtitle="Your masjid’s own app"
      status={APP_STATUS[app.status]}
      facts={facts}
      includedIn={plansFrom(APPLICATION_PLAN)}
      plan={plan}
      actions={app.status === 'not_started' ? (
        <WebLinkButton href={SETUP_CALL_URL} external>Book a set-up call</WebLinkButton>
      ) : (
        <>
          <WebButton onClick={onManage}>Manage</WebButton>
          {app.status === 'live' && <WebButton variant="ghost" onClick={onShare}>Share the app</WebButton>}
        </>
      )}
    />
  );
}

export function PagesCard({ website, plan, onManage }: { website: ChannelsWebsite; plan: Plan; onManage: () => void }) {
  const published = websitePublished(website);
  return (
    <ProductCard
      icon="/icons/access/global.svg"
      title="Pages"
      subtitle="Your masjid website"
      status={website.enabled ? { label: 'Live', tone: 'live' } : { label: 'Off', tone: 'finished' }}
      facts={website.enabled
        ? [
          { text: website.address },
          { text: `${siteTheme(website.look).name} look · ${themesOnPlan(plan)} on your plan` },
          ...(published ? [{ text: published }] : []),
        ]
        : [
          { text: `Your address: ${website.address}` },
          { text: `Pick a look — ${themesOnPlan(plan)} on your plan` },
          { text: 'Switch it on when you’re happy' },
        ]}
      includedIn={plansFrom('free')}
      plan={plan}
      actions={website.enabled ? (
        <>
          <WebButton onClick={onManage}>Manage</WebButton>
          <WebLinkButton href={`https://${website.address}`} external variant="ghost">
            <MaskIcon src="/icons/plans/export.svg" size={16} />
            Open website
          </WebLinkButton>
        </>
      ) : (
        <WebButton onClick={onManage}>Set up Pages</WebButton>
      )}
    />
  );
}

export function ScreensCard({ theme, screens, plan, onManage, onConnect }: { theme: string; screens: TvScreen[]; plan: Plan; onManage: () => void; onConnect: () => void }) {
  const none = screens.length === 0;
  return (
    <ProductCard
      icon="/icons/access/monitor-mobile.svg"
      title="Screens"
      subtitle="Prayer times on your TVs"
      status={{ label: screensBadge(screens.length), tone: none ? 'finished' : 'live' }}
      facts={none
        ? [
          { text: `On the TV, open ${TV_ADDRESS}` },
          { text: 'Type the 6-digit code it shows into Connect a screen' },
          { text: 'Counts down to each Jama’ah' },
        ]
        : [
          ...screens.map((s) => ({ text: screenLineShort(s), warning: !s.online })),
          { text: `${themeName(theme)} colours · ${colourSetsOnPlan(plan).replace(' colour sets', '')} on your plan` },
        ]}
      includedIn={plansFrom('free')}
      plan={plan}
      actions={none ? (
        <WebButton onClick={onConnect}>Connect a screen</WebButton>
      ) : (
        <>
          <WebButton onClick={onManage}>Manage</WebButton>
          <WebButton variant="ghost" onClick={onConnect}>Connect a screen</WebButton>
        </>
      )}
    />
  );
}
