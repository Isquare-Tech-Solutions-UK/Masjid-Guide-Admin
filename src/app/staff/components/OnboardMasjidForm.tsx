'use client';

import { useState } from 'react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { createMasjidApi, type CreateMasjidRequest, type OnboardingResult } from '@/lib/api/staff';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';

interface OnboardMasjidFormProps {
  onCreated: (result: OnboardingResult) => void;
  /** Called when the form is sent, e.g. to clear an earlier notice. */
  onSubmitStart?: () => void;
}

const EMPTY: CreateMasjidRequest = { slug: '', name: '', timezone: 'Europe/London', adminEmail: '', adminFullName: '' };

type Field = keyof CreateMasjidRequest;

/** Creates a masjid and its first admin, who is emailed a link to choose a password. */
export default function OnboardMasjidForm({ onCreated, onSubmitStart }: OnboardMasjidFormProps) {
  const [form, setForm] = useState<CreateMasjidRequest>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field | 'general', string>>>({});
  const [isLoading, setIsLoading] = useState(false);

  const update = (field: Field) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = field === 'slug' ? e.target.value.toLowerCase() : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined, general: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitStart?.();
    setIsLoading(true);
    setErrors({});
    try {
      const response = await createMasjidApi({ ...form, timezone: form.timezone?.trim() || undefined });
      setForm(EMPTY);
      onCreated(response.data);
    } catch (err) {
      const fields: Field[] = ['slug', 'name', 'timezone', 'adminEmail', 'adminFullName'];
      const fieldErrors = Object.fromEntries(
        fields.map((f) => [f, fieldError(err, f)]).filter(([, message]) => message)
      ) as Partial<Record<Field, string>>;
      setErrors(
        Object.keys(fieldErrors).length > 0
          ? fieldErrors
          : { general: withRequestRef(messageOf(err, 'Could not onboard the masjid.'), err) }
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {errors.general && (
        <div className="p-4 rounded-[12px] bg-red-50 border border-red-200">
          <p className="font-inter text-[14px] text-[var(--error)]">{errors.general}</p>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Masjid name" value={form.name} onChange={update('name')} error={errors.name} required />
        <Input
          label={`Address: ${form.slug || 'subdomain'}.masjidguide.com`}
          placeholder="abubakar"
          value={form.slug}
          onChange={update('slug')}
          error={errors.slug}
          required
        />
        <Input label="Time zone" placeholder="Europe/London" value={form.timezone} onChange={update('timezone')} error={errors.timezone} />
        <div />
        <Input label="Admin full name" value={form.adminFullName} onChange={update('adminFullName')} error={errors.adminFullName} required />
        <Input label="Admin email" type="email" value={form.adminEmail} onChange={update('adminEmail')} error={errors.adminEmail} required />
      </div>
      <div>
        <Button type="submit" variant="primary" size="md" isLoading={isLoading}>
          Onboard Masjid
        </Button>
      </div>
    </form>
  );
}
