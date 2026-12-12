'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AccessLayout, { AccessHeading } from '@/components/auth/AccessLayout';
import PasswordRules from '@/components/auth/PasswordRules';
import PasswordField from '@/components/ui/PasswordField';
import WebButton from '@/components/ui/WebButton';
import { useAuth } from '@/contexts/AuthContext';
import { changePassword } from '@/lib/api/account';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import { rememberTemporaryPassword, temporaryPasswordInMemory } from '@/lib/temporary-password';
import { afterPasswordPath } from '@/lib/onboarding';

/**
 * First sign-in with the temporary password from the Masjid Guide team
 * : the admin sets their own before anything else, then
 * goes on to the set-up (13.02). The dashboard sends them here while
 * mustChangePassword is set.
 */
export default function ChoosePasswordPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, updateUser, logout } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) router.replace('/login');
    else if (!user?.mustChangePassword) router.replace(afterPasswordPath(user));
  }, [isLoading, isAuthenticated, user, router]);

  if (isLoading || !isAuthenticated || !user?.mustChangePassword) {
    return (
      <AccessLayout>
        <div className="h-[200px] w-full" aria-busy="true" />
      </AccessLayout>
    );
  }

  return (
    <AccessLayout>
      <ChoosePasswordForm
        firstName={user.fullName.trim().split(/\s+/)[0] ?? ''}
        onDone={() => {
          rememberTemporaryPassword(null);
          updateUser({ mustChangePassword: false });
          // A new masjid's admin goes on to our team's set-up (13.02).
          router.replace(afterPasswordPath(user));
        }}
        onSignOut={() => {
          rememberTemporaryPassword(null);
          logout();
        }}
      />
    </AccessLayout>
  );
}

function ChoosePasswordForm({ firstName, onDone, onSignOut }: { firstName: string; onDone: () => void; onSignOut: () => void }) {
  // Kept from the sign-in a moment ago; asked for again after a reload.
  const [remembered] = useState(temporaryPasswordInMemory);
  const [temporary, setTemporary] = useState(remembered ?? '');
  const [askTemporary, setAskTemporary] = useState(!remembered);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ temporary?: string; password?: string; general?: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  const rules = [
    // After a reload the temporary password is asked for again, so say it's still needed for the button.
    ...(askTemporary ? [{ label: 'Temporary password entered', met: temporary.length > 0 }] : []),
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'Includes a number', met: /\d/.test(password) },
    { label: 'Both passwords match', met: confirm.length > 0 && password === confirm },
  ];
  const allMet = rules.every((r) => r.met) && temporary.length > 0;
  const mismatch = confirm.length > 0 && confirm.length >= password.length && password !== confirm;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allMet) return;
    setIsLoading(true);
    setErrors({});
    try {
      await changePassword(temporary, password);
      onDone();
    } catch (err) {
      const wrongTemporary = fieldError(err, 'currentPassword');
      if (wrongTemporary) {
        setAskTemporary(true);
        setTemporary('');
        setErrors({ temporary: 'That isn’t the temporary password we gave you' });
      } else {
        const newError = fieldError(err, 'newPassword');
        setErrors(newError ? { password: newError } : { general: withRequestRef(messageOf(err, 'We couldn’t save the password. Please try again.'), err) });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <AccessHeading title="Set your own password">
        {`${firstName ? `Welcome, ${firstName}. ` : ''}You signed in with the temporary password our team sent you — choose your own to carry on.`}
      </AccessHeading>
      {errors.general && (
        <p role="alert" className="w-full p-[12px] rounded-[8px] bg-red-50 border border-red-200 font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">
          {errors.general}
        </p>
      )}
      <form onSubmit={submit} noValidate className="flex flex-col gap-[16px] w-full">
        {askTemporary && (
          <PasswordField
            label="Temporary password"
            value={temporary}
            onChange={(e) => { setTemporary(e.target.value); setErrors((s) => ({ ...s, temporary: undefined })); }}
            helper={
              remembered
                ? 'The one our team gave you, e.g. Noor-4827-Kite'
                : 'We ask for it again after the page reloads, to check it’s you. It’s the one our team gave you, e.g. Noor-4827-Kite'
            }
            error={errors.temporary}
            autoComplete="current-password"
            autoFocus
          />
        )}
        <PasswordField
          label="New password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setErrors((s) => ({ ...s, password: undefined })); }}
          helper="At least 8 characters"
          error={errors.password}
          autoComplete="new-password"
          autoFocus={!askTemporary}
        />
        <PasswordField
          label="Type it again"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? 'The two passwords don’t match' : undefined}
          autoComplete="new-password"
        />
        <PasswordRules rules={rules} />
        <WebButton type="submit" fullWidth disabled={!allMet} isLoading={isLoading}>
          Save and continue
        </WebButton>
        <WebButton variant="ghost" fullWidth onClick={onSignOut}>
          Sign out
        </WebButton>
      </form>
    </>
  );
}
