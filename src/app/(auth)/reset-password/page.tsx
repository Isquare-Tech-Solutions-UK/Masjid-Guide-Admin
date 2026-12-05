'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import MasjidGuideLogo from '@/components/brand/MasjidGuideLogo';
import { resetPasswordApi } from '@/lib/api/auth';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';

/**
 * Where password reset and invitation emails land:
 * https://admin.masjidguide.com/reset-password?token=...
 */
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const token = useSearchParams().get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; general?: string }>({});
  const [done, setDone] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setErrors({ password: 'Password must be at least 8 characters' });
      return;
    }
    if (password !== confirm) {
      setErrors({ confirm: 'The passwords do not match' });
      return;
    }
    setIsLoading(true);
    setErrors({});
    try {
      await resetPasswordApi(token, password);
      setDone(true);
    } catch (err) {
      const passwordError = fieldError(err, 'newPassword');
      setErrors(
        passwordError
          ? { password: passwordError }
          : { general: withRequestRef(messageOf(err, 'Could not set the password. Please try again.'), err) }
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-[448px] p-6 flex flex-col gap-6">
        <MasjidGuideLogo height={36} priority />
        <h1 className="font-inter font-semibold text-[32px] text-[var(--grey-800)]">Choose a password</h1>

        {!token ? (
          <p className="font-inter text-[16px] text-[var(--grey-100)]">
            This link is missing its token. Open the link from your email again, or ask for a new one from the{' '}
            <Link href="/login" className="text-[var(--brand)] hover:underline">sign-in page</Link>.
          </p>
        ) : done ? (
          <>
            <p className="font-inter text-[16px] text-[var(--grey-100)]">
              Your password is set. You can sign in with it now.
            </p>
            <Link href="/login">
              <Button type="button" variant="primary" size="md" fullWidth>
                Go to Sign-In
              </Button>
            </Link>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {errors.general && (
              <div className="p-4 rounded-[12px] bg-red-50 border border-red-200">
                <p className="font-inter text-[14px] text-[var(--error)]">{errors.general}</p>
              </div>
            )}
            <Input
              label="New password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              showPasswordToggle
              autoComplete="new-password"
            />
            <Input
              label="Confirm new password"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              error={errors.confirm}
              showPasswordToggle
              autoComplete="new-password"
            />
            <Button type="submit" variant="primary" size="md" fullWidth isLoading={isLoading}>
              Set Password
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
