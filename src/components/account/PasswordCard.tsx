'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import WebField from '@/components/ui/WebField';
import WebButton from '@/components/ui/WebButton';

export interface PasswordErrors {
  currentPassword?: string;
  newPassword?: string;
}

/** Password (Figma 11.03): current and new. A new one signs out every other device. */
export default function PasswordCard({ onChange }: { onChange: (current: string, next: string) => Promise<PasswordErrors | void> }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [errors, setErrors] = useState<PasswordErrors>({});
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found: PasswordErrors = {};
    if (!current) found.currentPassword = 'Enter your current password';
    if (next.length < 8 || !/\d/.test(next)) found.newPassword = 'Use 8 or more characters with at least one number';
    if (found.currentPassword || found.newPassword) return setErrors(found);
    setSaving(true);
    try {
      const refused = await onChange(current, next);
      if (refused) {
        setErrors(refused);
      } else {
        setCurrent('');
        setNext('');
        setErrors({});
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Password" subtitle="Change it if you think someone else knows it.">
      <form onSubmit={submit} noValidate className="flex flex-col gap-[16px]">
        <div className="flex flex-wrap gap-[16px]">
          <WebField
            className="flex-1 min-w-[220px]"
            label="Current password"
            type="password"
            value={current}
            onChange={(e) => { setCurrent(e.target.value); setErrors((er) => ({ ...er, currentPassword: undefined })); }}
            error={errors.currentPassword}
            autoComplete="current-password"
          />
          <WebField
            className="flex-1 min-w-[220px]"
            label="New password"
            type="password"
            value={next}
            onChange={(e) => { setNext(e.target.value); setErrors((er) => ({ ...er, newPassword: undefined })); }}
            error={errors.newPassword}
            helper="At least 8 characters, including a number"
            autoComplete="new-password"
          />
        </div>
        <div className="flex justify-end">
          <WebButton type="submit" variant="secondary" isLoading={saving}>Change password</WebButton>
        </div>
      </form>
    </Card>
  );
}
