'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import Toast from '@/components/ui/Toast';
import { getSettings, updateSettings, uploadLogo } from '@/lib/api/settings';
import { setMasjidLogo } from '@/lib/masjid-logo';
import { getChannels } from '@/lib/api/channels';
import { hasApp as planHasApp, planOf } from '@/lib/plans';
import { usePlanCatalogue } from '@/lib/plan-catalogue';
import type { ChannelsOverview } from '@/types/channels';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import type { MasjidSettingsResponse } from '@/types/settings';
import {
  FACILITIES, SERVICES, addOwn, changesOf, checkLogo, formOf, locatePostcode, requestOf, sameForm, validate,
  type FormErrors, type MasjidDetailsForm,
} from '@/lib/masjid-details';
import MyMasjidTabs, { type MyMasjidTab } from './MyMasjidTabs';
import BasicsCard from './BasicsCard';
import ContactCard from './ContactCard';
import AboutCard from './AboutCard';
import ServicesCard from './ServicesCard';
import WhereThisAppears from './WhereThisAppears';
import InfoBanner from './InfoBanner';
import MasjidInfoPreview from './MasjidInfoPreview';
import UnsavedChangesModal from '@/components/ui/UnsavedChangesModal';
import { useLeaveGuard } from '@/lib/use-leave-guard';

/** My Masjid → Masjid details (Figma 07.01): what people see under "Masjid information" in the app. */
export default function MasjidDetailsTab({ onTab }: { onTab: (tab: MyMasjidTab) => void }) {
  usePlanCatalogue();
  const [saved, setSaved] = useState<MasjidSettingsResponse | null>(null);
  const [form, setForm] = useState<MasjidDetailsForm | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [errors, setErrors] = useState<FormErrors>({});
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [logoError, setLogoError] = useState<string>();
  const [channels, setChannels] = useState<ChannelsOverview | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoadError(undefined);
    getSettings()
      .then((s) => { setSaved(s); setForm(formOf(s)); })
      .catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Your masjid’s details couldn’t be loaded.'), err)));
  }, []);

  useEffect(load, [load]);

  useEffect(() => {
    let live = true;
    getChannels().then((c) => { if (live) setChannels(c); }).catch(() => undefined);
    return () => { live = false; };
  }, []);

  // The app preview shows only when the masjid's plan has its own app.
  const hasApp = !channels || planHasApp(planOf(channels.plan));

  const dirty = useMemo(() => !!saved && !!form && !sameForm(form, formOf(saved)), [saved, form]);

  // Leaving with unsaved changes asks first (Figma 12.09).
  const leaveGuard = useLeaveGuard(dirty);
  const changes = useMemo(() => (saved && form && dirty ? changesOf(formOf(saved), form) : []), [saved, form, dirty]);

  const clearToast = useCallback(() => setToast(null), []);

  const patch = (change: Partial<MasjidDetailsForm>) => {
    setForm((f) => (f ? { ...f, ...change } : f));
    setSaveError(undefined);
    const keys = Object.keys(change) as (keyof FormErrors)[];
    if (keys.some((k) => errors[k])) setErrors((e) => { const next = { ...e }; keys.forEach((k) => delete next[k]); return next; });
  };

  /** Saves; true when it worked. */
  const save = async (): Promise<boolean> => {
    if (!form || !saved) return false;
    const problems = validate(form);
    setErrors(problems);
    if (Object.keys(problems).length > 0) {
      setSaveError('Check the highlighted fields, then save again.');
      return false;
    }
    setSaving(true);
    setSaveError(undefined);
    try {
      const postcodeChanged = form.postcode.trim().toUpperCase() !== (saved.address?.postcode ?? '').toUpperCase();
      const location = postcodeChanged && form.postcode.trim() ? await locatePostcode(form.postcode) : null;
      const next = await updateSettings(requestOf(form, saved, location));
      const merged = { ...next, stripe: next.stripe ?? saved.stripe };
      setSaved(merged);
      setForm(formOf(merged));
      setToast('Saved. The app shows the changes within a minute.');
      return true;
    } catch (err) {
      setSaveError(withRequestRef(messageOf(err, 'Your changes couldn’t be saved. Try again.'), err));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const replaceLogo = async (file: File) => {
    setLogoError(undefined);
    const problem = await checkLogo(file);
    if (problem) {
      setLogoError(problem);
      return;
    }
    setUploading(true);
    try {
      const next = await uploadLogo(file);
      setSaved((s) => (s ? { ...s, logoUrl: next.logoUrl } : s));
      setMasjidLogo(next.logoUrl);
      setToast('Logo updated. The app icon changes with the next app update.');
    } catch (err) {
      setLogoError(withRequestRef(messageOf(err, 'The logo couldn’t be uploaded. Try again.'), err));
    } finally {
      setUploading(false);
    }
  };

  const toggle = (group: 'services' | 'facilities', key: string) =>
    setForm((f) => (f ? { ...f, [group]: { ...f[group], [key]: !(f[group] as Record<string, boolean>)[key] } } : f));

  const addTo = (group: 'ownServices' | 'ownFacilities', name: string) => {
    if (!form) return undefined;
    const result = addOwn(form[group], name, group === 'ownServices' ? SERVICES : FACILITIES);
    if (!result.error) patch({ [group]: result.list });
    return result.error;
  };

  const removeFrom = (group: 'ownServices' | 'ownFacilities', name: string) =>
    setForm((f) => (f ? { ...f, [group]: f[group].filter((x) => x !== name) } : f));

  return (
    <div className="flex flex-col gap-[24px]">
      <PageHeader
        eyebrow="Home  /  My Masjid"
        title="My Masjid"
        subtitle="What people see under “Masjid information” in the app. Change anything, then press Save."
        actions={
          <>
            <WebButton disabled={!form || !dirty} isLoading={saving} onClick={() => { void save(); }}>
              {!saving && <MaskIcon src="/icons/ui/plus.svg" size={16} />}
              Save changes
            </WebButton>
          </>
        }
      />
      <MyMasjidTabs active="masjid" onChange={(tab) => leaveGuard.guard(() => onTab(tab))} />

      {saveError && (
        <p role="alert" className="px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-danger-subtle)] font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-danger)]">
          {saveError}
        </p>
      )}

      {loadError ? (
        <div className="flex flex-col items-start gap-[12px] p-[24px] rounded-[20px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{loadError}</p>
          <WebButton variant="secondary" size="sm" onClick={load}>Try again</WebButton>
        </div>
      ) : !form ? (
        <div className="flex flex-col gap-[24px]" aria-busy="true" aria-label="Loading">
          {[200, 220, 180, 260].map((h) => (
            <div key={h} className="rounded-[20px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] animate-pulse" style={{ height: h }} />
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap items-start gap-[24px]">
          <div className="flex-[1_1_560px] min-w-0 flex flex-col gap-[24px]">
            <BasicsCard
              name={form.name}
              organisation={form.organisation}
              logoUrl={saved?.logoUrl}
              nameError={errors.name}
              logoError={logoError}
              uploading={uploading}
              onName={(name) => patch({ name })}
              onOrganisation={(organisation) => patch({ organisation })}
              onLogo={replaceLogo}
            />
            <ContactCard form={form} errors={errors} onChange={(key, value) => patch({ [key]: value })} />
            <AboutCard about={form.about} error={errors.about} onChange={(about) => patch({ about })} />
            <ServicesCard
              form={form}
              errors={errors}
              onToggleService={(k) => toggle('services', k)}
              onToggleFacility={(k) => toggle('facilities', k)}
              onAddService={(n) => addTo('ownServices', n)}
              onAddFacility={(n) => addTo('ownFacilities', n)}
              onRemoveService={(n) => removeFrom('ownServices', n)}
              onRemoveFacility={(n) => removeFrom('ownFacilities', n)}
              onCapacity={(key, value) => patch({ [key]: value })}
            />
          </div>
          <aside className="flex-[1_1_300px] max-w-[360px] min-w-0 flex flex-col gap-[16px] lg:sticky lg:top-[16px]">
            {hasApp && (
              <div className="flex flex-col gap-[12px]">
                <p className="text-center font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]">
                  Live preview · Mobile app
                </p>
                <MasjidInfoPreview form={form} logoUrl={saved?.logoUrl} />
                {dirty && <p className="text-center font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Includes changes you haven’t saved yet.</p>}
              </div>
            )}
            <WhereThisAppears channels={channels} />
            <InfoBanner message="Saved changes appear in the app within a minute — no app update needed." />
          </aside>
        </div>
      )}

      <Toast message={toast} onDone={clearToast} />
      <UnsavedChangesModal
        isOpen={leaveGuard.pending}
        changes={changes}
        saving={saving}
        onKeepEditing={leaveGuard.keep}
        onLeave={leaveGuard.leave}
        onSaveAndLeave={async () => { if (await save()) leaveGuard.leave(); else leaveGuard.keep(); }}
      />
    </div>
  );
}
