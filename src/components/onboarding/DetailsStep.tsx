'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import WebButton from '@/components/ui/WebButton';
import WebField from '@/components/ui/WebField';
import MasjidLogo from '@/components/my-masjid/MasjidLogo';
import { getSettings, updateSettings, uploadLogo } from '@/lib/api/settings';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { setMasjidLogo } from '@/lib/masjid-logo';
import { checkLogo, formOf, locatePostcode, requestOf, sameForm, validate, type FormErrors, type MasjidDetailsForm } from '@/lib/masjid-details';
import { phoneInput, postcodeInput } from '@/lib/uk-formats';
import type { MasjidSettingsResponse } from '@/types/settings';
import OnboardingCard from './OnboardingCard';
import StepLoading from './StepLoading';

interface DetailsStepProps {
  onBack: () => void;
  /** After a save (or when nothing changed); gets the masjid's name as saved. */
  onNext: (masjidName: string) => Promise<void> | void;
}

type Field = 'name' | 'phone' | 'address' | 'town' | 'postcode' | 'email';

/**
 * 13.03 · Step 1: the masjid details our team entered. Same fields and checks
 * as My Masjid → Masjid details (07.01), saved to the same record.
 */
export default function DetailsStep({ onBack, onNext }: DetailsStepProps) {
  const [saved, setSaved] = useState<MasjidSettingsResponse | null>(null);
  const [form, setForm] = useState<MasjidDetailsForm | null>(null);
  // Not on My Masjid's form, so kept beside it.
  const [charityNumber, setCharityNumber] = useState('');
  const [loadError, setLoadError] = useState<string>();
  const [errors, setErrors] = useState<FormErrors>({});
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [logoError, setLogoError] = useState<string>();
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    setLoadError(undefined);
    getSettings()
      .then((s) => { setSaved(s); setForm(formOf(s)); setCharityNumber(s.charityNumber ?? ''); })
      .catch((err: unknown) => setLoadError(withRequestRef(messageOf(err, 'Your masjid’s details couldn’t be loaded.'), err)));
  }, []);
  useEffect(load, [load]);

  const patch = (key: Field, value: string) => {
    setForm((f) => (f ? { ...f, [key]: value } : f));
    setSaveError(undefined);
    setErrors((e) => (e[key as keyof FormErrors] ? { ...e, [key]: undefined } : e));
  };

  const save = async () => {
    if (!form || !saved) return;
    const problems = validate(form);
    setErrors(problems);
    if (Object.values(problems).some(Boolean)) {
      setSaveError('Check the highlighted fields, then try again.');
      return;
    }
    setSaving(true);
    setSaveError(undefined);
    try {
      let name = saved.name;
      const charityChanged = charityNumber.trim() !== (saved.charityNumber ?? '');
      if (!sameForm(form, formOf(saved)) || charityChanged) {
        const postcodeChanged = form.postcode.trim().toUpperCase() !== (saved.address?.postcode ?? '').toUpperCase();
        const location = postcodeChanged && form.postcode.trim() ? await locatePostcode(form.postcode) : null;
        const next = await updateSettings({ ...requestOf(form, saved, location), charityNumber: charityNumber.trim() });
        setSaved({ ...next, stripe: next.stripe ?? saved.stripe });
        name = next.name;
      }
      await onNext(name);
    } catch (err) {
      setSaveError(withRequestRef(messageOf(err, 'Your changes couldn’t be saved. Try again.'), err));
    } finally {
      setSaving(false);
    }
  };

  const replaceLogo = async (file: File) => {
    setLogoError(undefined);
    const problem = await checkLogo(file);
    if (problem) { setLogoError(problem); return; }
    setUploading(true);
    try {
      const next = await uploadLogo(file);
      setSaved((s) => (s ? { ...s, logoUrl: next.logoUrl } : s));
      setMasjidLogo(next.logoUrl);
    } catch (err) {
      setLogoError(withRequestRef(messageOf(err, 'The logo couldn’t be uploaded. Try again.'), err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <OnboardingCard
      eyebrow="Step 1 of 4"
      title="Check your masjid details"
      intro="Our team filled these in from your set-up call. Change anything that isn’t right — it shows on your app, website and TV."
      footerLeft={<WebButton variant="secondary" onClick={onBack} disabled={saving}>Back</WebButton>}
      footerRight={<WebButton onClick={save} isLoading={saving} disabled={!form}>Save and continue</WebButton>}
    >
      {!form ? (
        <StepLoading error={loadError} onRetry={load} />
      ) : (
        <>
          <div className="flex flex-col gap-[8px]">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-[16px] p-[16px] rounded-[12px] bg-[var(--color-bg-surface-subtle)]">
              <MasjidLogo url={saved?.logoUrl} size={48} />
              <span className="flex-1 min-w-[180px] flex flex-col gap-[2px]">
                <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">Masjid logo</span>
                <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Used for the app icon, the website and the TV screens.</span>
              </span>
              <WebButton variant="secondary" size="sm" isLoading={uploading} onClick={() => fileRef.current?.click()}>Change logo</WebButton>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) void replaceLogo(file);
                }}
              />
            </div>
            {logoError && <p role="alert" className="font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]">{logoError}</p>}
          </div>

          <div className="flex flex-col gap-[16px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[16px] items-start">
              <WebField label="Masjid name" value={form.name} onChange={(e) => patch('name', e.target.value)} helper="As people know it" error={errors.name} />
              <WebField label="Phone" type="tel" value={form.phone} onChange={(e) => patch('phone', phoneInput(e.target.value))} error={errors.phone} inputMode="tel" maxLength={20} autoComplete="tel" />
            </div>
            <WebField label="Address" value={form.address} onChange={(e) => patch('address', e.target.value)} helper="Shown on the website with a map" autoComplete="address-line1" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[16px] items-start">
              <WebField label="Town" value={form.town} onChange={(e) => patch('town', e.target.value)} autoComplete="address-level2" />
              <WebField label="Postcode" value={form.postcode} onChange={(e) => patch('postcode', postcodeInput(e.target.value))} error={errors.postcode} maxLength={8} autoComplete="postal-code" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[16px] items-start">
              <WebField label="Email" type="email" value={form.email} onChange={(e) => patch('email', e.target.value)} error={errors.email} autoComplete="email" />
              <WebField label="Charity number (optional)" value={charityNumber} maxLength={40} onChange={(e) => { setCharityNumber(e.target.value); setSaveError(undefined); }} />
            </div>
          </div>
          {saveError && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{saveError}</p>}
        </>
      )}
    </OnboardingCard>
  );
}
