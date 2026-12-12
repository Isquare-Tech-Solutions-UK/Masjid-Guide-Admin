'use client';
import { parseServerTime } from '@/lib/masjid-time';

import { useEffect, useState } from 'react';
import type { Campaign } from '@/types';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import WebField from '@/components/ui/WebField';
import PickOrAddField from '@/components/ui/PickOrAddField';
import { DateRangeField } from '@/components/ui/DateField';
import Switch from '@/components/ui/Switch';
import Checkbox from '@/components/ui/Checkbox';
import CampaignPreview from './CampaignPreview';
import { useAuth } from '@/contexts/AuthContext';
import { createCampaign, updateCampaign } from '@/lib/api/campaigns';
import { createDonationCause, getDonationCauses } from '@/lib/api/settings';
import { messageOf } from '@/lib/api/errors';
import {
  AMOUNT_CHOICES, CATEGORIES, DEFAULT_AMOUNTS, MAX_NAME, count, dateNote, dayLabel, money, viewOf,
} from '@/lib/campaign-format';
import { dayIso } from '@/lib/event-format';

interface CampaignFormModalProps {
  /** The campaign to edit; none for a new one. */
  campaign?: Campaign | null;
  /** Other live campaigns, for the preview. */
  others?: Campaign[];
  raisedSoFar?: number | null;
  donationsSoFar?: number | null;
  onClose: () => void;
  onSaved: (message: string, saved: Campaign) => void;
}

interface Errors {
  title?: string;
  category?: string;
  goal?: string;
  dates?: string;
  description?: string;
  channels?: string;
}

const MAX_WHY = 1000;

function ToggleRow({ title, hint, checked, onChange }: { title: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-[12px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-canvas)] border border-[var(--color-border-default)]">
      <div className="flex-1 flex flex-col gap-[2px]">
        <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{title}</span>
        <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{hint}</span>
      </div>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

function AmountChip({ amount, on, onToggle }: { amount: number; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={`px-[16px] py-[8px] rounded-full font-inter font-medium text-[14px] leading-[20px] border transition-colors
        ${on ? 'bg-[var(--color-bg-brand)] border-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]' : 'bg-[var(--color-bg-surface)] border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]'}`}
    >
      £{amount}
    </button>
  );
}

/** New and edit campaign (Figma 06.03 and 06.04), with the app's Donate tab as a live preview. */
export default function CampaignFormModal({ campaign, others = [], raisedSoFar = null, donationsSoFar = null, onClose, onSaved }: CampaignFormModalProps) {
  const { masjid, user } = useAuth();
  const editing = !!campaign;
  const live = campaign ? viewOf(campaign) === 'active' : false;
  const today = dayIso(new Date());

  const [title, setTitle] = useState(campaign?.title ?? '');
  const [category, setCategory] = useState(campaign?.category && campaign.category !== 'General' ? campaign.category : CATEGORIES[0]);
  // The masjid's categories (My Masjid → Quick settings); the built-in list until they load.
  const [categories, setCategories] = useState<string[]>([...CATEGORIES]);
  useEffect(() => {
    getDonationCauses().then((list) => { if (list.length) setCategories(list); }).catch(() => undefined);
  }, []);
  const [goal, setGoal] = useState(campaign ? String(Number(campaign.goalAmount)) : '');
  const [start, setStart] = useState(campaign?.startDate?.slice(0, 10) ?? today);
  const [end, setEnd] = useState(campaign?.endDate?.slice(0, 10) ?? '');
  const [closeOnGoal, setCloseOnGoal] = useState(campaign?.closeOnGoal ?? true);
  const [why, setWhy] = useState(campaign?.description ?? '');
  const [amounts, setAmounts] = useState<number[]>(campaign?.suggestedAmounts?.length ? campaign.suggestedAmounts : DEFAULT_AMOUNTS);
  const [recentDonors, setRecentDonors] = useState(campaign?.showRecentDonors ?? true);
  const [channels, setChannels] = useState({
    app: campaign?.showOnApp ?? true,
    website: campaign?.showOnWebsite ?? true,
    tv: campaign?.showOnTv ?? false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState<'draft' | 'publish' | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const goalNumber = Number(goal.replace(/[£,\s]/g, ''));
  const raised = Number(campaign?.raisedAmount ?? 0);

  const validate = (): Errors => {
    const e: Errors = {};
    if (title.trim().length < 2) e.title = 'Give the campaign a name.';
    if (!category.trim()) e.category = 'Pick a category, or type a new one.';
    if (!goal.trim() || !Number.isFinite(goalNumber) || goalNumber <= 0) e.goal = 'Enter the amount you want to raise, e.g. 5000.';
    else if (live && goalNumber <= raised) e.goal = `The goal has to be more than the ${money(raised)} already raised.`;
    if (end && end < start) e.dates = 'The end date can’t be before the start date.';
    if (!why.trim()) e.description = 'Say what the money pays for, in two or three sentences.';
    if (!channels.app && !channels.website && !channels.tv) e.channels = 'Choose at least one place to show it.';
    return e;
  };

  const save = async (asDraft: boolean) => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(asDraft ? 'draft' : 'publish');
    setFailure(null);
    const status = live ? campaign!.status : asDraft ? 'draft' : 'active';
    const body = {
      title: title.trim(),
      category,
      description: why.trim(),
      goalAmount: goalNumber,
      startDate: start,
      endDate: end || undefined,
      closeOnGoal,
      suggestedAmounts: [...amounts].sort((a, b) => a - b),
      showRecentDonors: recentDonors,
      showOnApp: channels.app,
      showOnWebsite: channels.website,
      showOnTv: channels.tv,
    };
    try {
      if (editing) {
        const saved = await updateCampaign(campaign!.id, { ...body, status });
        const message = live ? 'Changes saved. They show in the app straight away.' : asDraft ? 'Draft saved.' : `“${saved.title}” is live.`;
        onSaved(message, saved);
      } else {
        const saved = await createCampaign({ ...body, status: asDraft ? 'draft' : 'active' });
        onSaved(asDraft ? 'Draft saved. Only admins can see it.' : `“${saved.title}” is live.`, saved);
      }
    } catch (err) {
      setFailure(messageOf(err, 'Could not save the campaign. Try again.'));
      setSaving(null);
    }
  };

  const toggleAmount = (a: number) =>
    setAmounts((list) => (list.includes(a) ? list.filter((x) => x !== a) : list.length >= 5 ? list : [...list, a]));

  const startsLater = start > today;
  const previewBadge = editing && campaign
    ? dateNote({ ...campaign, startDate: start, endDate: end || undefined })
    : startsLater ? `Starts ${dayLabel(start).replace(/ \d{4}$/, '')}` : null;

  const lastChanged = campaign?.updatedAt ?? campaign?.createdAt;
  const footerNote = editing
    ? lastChanged
      ? `Last changed${campaign?.createdBy?.email === user?.email ? ' by you' : ''} on ${parseServerTime(lastChanged).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}.`
      : undefined
    : 'Funds go straight to your connected bank account.';

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="xl"
      title={editing ? 'Edit campaign' : 'New campaign'}
      subtitle={editing ? (live ? 'Changes show in the app straight away.' : 'Finish it and publish when you’re ready.') : 'Tell people what you’re raising for and why. Clear goals raise more.'}
      footerNote={footerNote}
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose} disabled={!!saving}>Cancel</WebButton>
          {live ? (
            <WebButton onClick={() => save(false)} isLoading={saving === 'publish'} disabled={!!saving}>Save changes</WebButton>
          ) : (
            <>
              <WebButton variant="secondary" onClick={() => save(true)} isLoading={saving === 'draft'} disabled={!!saving}>Save as draft</WebButton>
              <WebButton onClick={() => save(false)} isLoading={saving === 'publish'} disabled={!!saving}>Publish campaign</WebButton>
            </>
          )}
        </>
      }
    >
      <div className="flex flex-col lg:flex-row gap-[32px] items-start">
        <div className="flex-1 min-w-0 w-full flex flex-col gap-[16px]">
          {live && campaign && (
            <p className="flex items-center gap-[8px] px-[12px] py-[10px] rounded-[10px] bg-[var(--color-bg-brand-subtle)] font-inter text-[13px] leading-[18px] text-[var(--color-text-brand)]">
              <span className="size-[6px] rounded-full bg-[var(--color-bg-brand)] shrink-0" aria-hidden="true" />
              Live in the app · {money(raised)} raised from {count(campaign.donorCount)} donors · {dateNote(campaign)}
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-[16px]">
            <WebField
              label="Campaign name"
              value={title}
              maxLength={MAX_NAME}
              placeholder="e.g. Masjid Roof Repairs"
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
              helper={`${title.length} / ${MAX_NAME} characters`}
            />
            <PickOrAddField
              label="Category"
              value={category}
              onChange={setCategory}
              items={categories}
              onItemsChange={setCategories}
              addItem={createDonationCause}
              noun="category"
              nounPlural="categories"
              manageHint="Manage categories in My Masjid → Quick settings"
              helper="Matches the filters in the app’s Donate tab"
              error={errors.category}
              className="w-full min-w-0"
            />
          </div>

          <div className="flex flex-col gap-[6px]">
            <div className="flex flex-col sm:flex-row gap-[16px]">
              <div className="flex-1 min-w-0">
                <WebField
                  label="Goal"
                  inputMode="decimal"
                  value={goal ? `£${/^\d+$/.test(goal) ? Number(goal).toLocaleString('en-GB') : goal}` : ''}
                  placeholder="£5,000"
                  onChange={(e) => setGoal(e.target.value.replace(/[^\d.]/g, ''))}
                  error={errors.goal}
                  helper="People see progress towards this"
                />
              </div>
              <DateRangeField
                className="contents"
                fromLabel="Starts"
                toLabel="Ends"
                from={start}
                to={end}
                onChange={(a, b) => { setStart(a); setEnd(b); }}
                weekday
                min={live ? undefined : today}
                toError={errors.dates}
              />
            </div>
            {errors.dates && <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]">{errors.dates}</p>}
          </div>

          <ToggleRow
            title="Close the campaign when the goal is reached"
            hint="On: the app shows “Goal reached” and stops taking gifts. Off: people can keep giving past 100%."
            checked={closeOnGoal}
            onChange={setCloseOnGoal}
          />

          <div className="flex flex-col gap-[6px]">
            <label htmlFor="campaign-why" className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">Why it matters</label>
            <textarea
              id="campaign-why"
              value={why}
              maxLength={MAX_WHY}
              placeholder="What will the money pay for, and why now?"
              onChange={(e) => setWhy(e.target.value)}
              aria-invalid={errors.description ? true : undefined}
              className={`w-full min-h-[96px] px-[12px] py-[10px] rounded-[8px] bg-[var(--color-bg-surface)] outline-none font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] resize-y border ${errors.description ? 'border-[var(--color-border-danger)]' : 'border-[var(--color-border-default)] focus:border-[1.5px] focus:border-[var(--color-border-brand)]'}`}
            />
            <p className={`font-inter text-[12px] leading-[16px] ${errors.description ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-tertiary)]'}`}>
              {errors.description ?? 'Two or three sentences. Say what the money pays for.'}
            </p>
          </div>

          <div className="flex flex-col gap-[8px]">
            <span className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">Suggested amounts in the app</span>
            <div className="flex flex-wrap gap-[8px]">
              {AMOUNT_CHOICES.map((a) => <AmountChip key={a} amount={a} on={amounts.includes(a)} onToggle={() => toggleAmount(a)} />)}
              <span title="People can always type their own amount" className="px-[16px] py-[8px] rounded-full bg-[var(--color-bg-brand)] font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-on-brand)]">Other</span>
            </div>
          </div>

          <ToggleRow
            title="Show recent donors in the app"
            hint="First name and initial only. Anonymous donors are never shown."
            checked={recentDonors}
            onChange={setRecentDonors}
          />

          <div className="flex flex-col gap-[8px]">
            <span className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">Show on</span>
            <div className="flex flex-wrap gap-[24px]">
              <Checkbox checked={channels.app} onChange={(v) => setChannels({ ...channels, app: v })} label="Mobile app" />
              <Checkbox checked={channels.website} onChange={(v) => setChannels({ ...channels, website: v })} label="Website" />
              <Checkbox checked={channels.tv} onChange={(v) => setChannels({ ...channels, tv: v })} label="Masjid TV" />
            </div>
            <p className={`font-inter text-[12px] leading-[16px] ${errors.channels ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-tertiary)]'}`}>
              {errors.channels ?? 'Mobile app and Website are on by default — tick Masjid TV to show it on the screens with a QR code. App: Donate tab · Website: Donate page.'}
            </p>
          </div>

          {failure && (
            <p role="alert" className="px-[12px] py-[10px] rounded-[8px] bg-[var(--color-bg-danger-subtle)] font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{failure}</p>
          )}
        </div>

        <div className="w-full lg:w-[300px] shrink-0 flex flex-col gap-[12px] lg:sticky lg:top-0">
          <p className="text-center font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">Live preview · Mobile app</p>
          <CampaignPreview
            masjidName={masjid?.name ?? 'Your masjid'}
            push={!editing && channels.app}
            raisedSoFar={raisedSoFar}
            donationsSoFar={donationsSoFar}
            others={others.filter((o) => o.id !== campaign?.id)}
            campaign={{
              title: title.trim(),
              category,
              description: why.trim(),
              goal: Number.isFinite(goalNumber) ? goalNumber : 0,
              raised,
              donors: campaign?.donorCount ?? 0,
              badge: previewBadge,
              showRecentDonors: recentDonors,
            }}
          />
          <p className="text-center font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
            Drafts are only visible to admins. Publishing notifies everyone who has fundraising notifications switched on.
          </p>
        </div>
      </div>
    </WebModal>
  );
}
