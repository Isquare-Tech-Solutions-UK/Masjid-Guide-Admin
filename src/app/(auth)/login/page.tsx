'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AccessLayout, { AccessHeading, AccessLegal, IconWell, TipCard } from '@/components/auth/AccessLayout';
import PasswordField from '@/components/ui/PasswordField';
import WebField from '@/components/ui/WebField';
import WebButton, { WebLinkButton } from '@/components/ui/WebButton';
import { useAuth } from '@/contexts/AuthContext';
import { ApiError } from '@/lib/api/client';
import { fieldError, masjidChoicesOf, withRequestRef } from '@/lib/api/errors';
import { setKeepSignedIn } from '@/lib/session-preference';
import type { LoginFormData, LoginFormErrors } from '@/types';
import type { MasjidRef } from '@/types/api';
import MaskIcon from '@/components/ui/MaskIcon';

/** How many wrong tries pause sign-in (the backend's LoginThrottle). */
const MAX_TRIES = 5;

function wrongPasswordMessage(attemptsLeft: unknown): string {
  if (typeof attemptsLeft !== 'number') return 'That email or username and password don’t match.';
  const tries = attemptsLeft === 1 ? '1 try' : `${attemptsLeft} tries`;
  return `That email or username and password don’t match. ${tries} left before sign-in pauses for 15 minutes.`;
}

export default function LoginPage() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<LoginFormData>({ email: '', password: '' });
  const [keepSignedIn, setKeep] = useState(true);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  // Set when the admin belongs to several masjids: they pick one to manage.
  const [masjidChoices, setMasjidChoices] = useState<MasjidRef[] | null>(null);
  // Set when sign-in is paused after too many wrong tries.
  const [lockedUntil, setLockedUntil] = useState<Date | null>(null);

  const validateForm = (): boolean => {
    const newErrors: LoginFormErrors = {};
    if (!formData.email.trim()) {
      newErrors.email = 'Type your email or the username our team gave you';
    } else if (formData.email.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'That doesn’t look like an email address';
    }
    if (!formData.password) {
      newErrors.password = 'Type your password';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const signIn = async (masjidId?: string) => {
    setIsLoading(true);
    setErrors({});
    try {
      setKeepSignedIn(keepSignedIn);
      await login(formData.email, formData.password, masjidId);
      // Redirect is handled by AuthContext
    } catch (error) {
      const choices = masjidChoicesOf(error);
      if (choices && choices.length > 0) {
        setMasjidChoices(choices);
      } else if (error instanceof ApiError && error.code === 'ACCOUNT_LOCKED') {
        const until = new Date(String(error.details?.lockedUntil ?? ''));
        setLockedUntil(Number.isNaN(until.getTime()) ? new Date(Date.now() + 15 * 60_000) : until);
      } else if (error instanceof ApiError && error.code === 'INVALID_CREDENTIALS') {
        setErrors({ password: wrongPasswordMessage(error.details?.attemptsLeft) });
      } else if (error instanceof ApiError && error.code === 'VALIDATION_ERROR' && error.details) {
        setErrors({ email: fieldError(error, 'email'), password: fieldError(error, 'password') });
      } else if (error instanceof ApiError) {
        setErrors({ general: withRequestRef(error.message, error) });
      } else {
        setErrors({ general: 'We couldn’t reach Masjid Guide. Check your internet and try again.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    await signIn();
  };

  const handleInputChange = (field: keyof LoginFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setMasjidChoices(null);
    if (errors[field] || errors.general) {
      setErrors((prev) => ({ ...prev, [field]: undefined, general: undefined }));
    }
  };

  if (lockedUntil) {
    return (
      <AccessLayout>
        <Locked
          email={formData.email}
          until={lockedUntil}
          onBack={() => {
            setLockedUntil(null);
            setFormData((prev) => ({ ...prev, password: '' }));
          }}
        />
      </AccessLayout>
    );
  }

  return (
    <AccessLayout>
      <AccessHeading title={masjidChoices ? 'Choose a masjid' : 'Welcome back'}>
        {masjidChoices
          ? 'Your account manages more than one masjid. Which one do you want to open?'
          : 'Sign in to manage your masjid.'}
      </AccessHeading>

      {errors.general && (
        <p role="alert" className="w-full p-[12px] rounded-[8px] bg-red-50 border border-red-200 font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">
          {errors.general}
        </p>
      )}

      {masjidChoices ? (
        <MasjidChoice
          masjids={masjidChoices}
          isLoading={isLoading}
          onChoose={(id) => signIn(id)}
          onBack={() => setMasjidChoices(null)}
        />
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[16px] w-full">
          <WebField
            label="Email or username"
            type="text"
            value={formData.email}
            onChange={handleInputChange('email')}
            error={errors.email}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
          />
          <PasswordField
            label="Password"
            value={formData.password}
            onChange={handleInputChange('password')}
            error={errors.password}
            autoComplete="current-password"
          />

          <div className="flex items-center gap-[12px] w-full">
            <label className="flex items-center gap-[8px] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={keepSignedIn}
                onChange={(e) => setKeep(e.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="size-[22px] rounded-[4px] flex items-center justify-center border border-[var(--color-border-strong)] bg-white
                  peer-checked:bg-[var(--color-bg-brand)] peer-checked:border-[var(--color-bg-brand)]
                  peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-border-brand)] peer-focus-visible:ring-offset-1"
              >
                {keepSignedIn && (
                  <MaskIcon src="/icons/ui/check.svg" size={16} className="text-white" />
                )}
              </span>
              <span className="font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)]">Keep me signed in</span>
            </label>
            <span className="flex-1" />
            <Link
              href={formData.email.includes('@') ? `/forgot-password?email=${encodeURIComponent(formData.email)}` : '/forgot-password'}
              className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-brand)] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <WebButton type="submit" fullWidth isLoading={isLoading}>
            Sign in
          </WebButton>
        </form>
      )}

      <div className="w-full flex flex-wrap sm:flex-nowrap items-center gap-[8px] p-[16px] rounded-[16px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
        <p className="flex-1 font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
          New to Masjid Guide? Book a call and we’ll set up your masjid.
        </p>
        <WebLinkButton href="https://masjidguide.com" external variant="secondary" size="sm">
          Book a call
        </WebLinkButton>
      </div>

      <AccessLegal />
    </AccessLayout>
  );
}

function Locked({ email, until, onBack }: { email: string; until: Date; onBack: () => void }) {
  const time = until.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const router = useRouter();
  return (
    <>
      <IconWell icon="/icons/line/lock.svg" />
      <AccessHeading title="Sign-in is paused for 15 minutes">
        There were {MAX_TRIES} wrong tries for {email || 'this email'}, so we’ve paused sign-in to keep the masjid safe.
        You can try again at {time}.
      </AccessHeading>
      <TipCard title="Forgotten your password?">
        Reset it now and you can sign in straight away — you don’t need to wait for the 15 minutes.
      </TipCard>
      <div className="flex flex-wrap gap-[12px]">
        <WebButton onClick={() => router.push(email.includes('@') ? `/forgot-password?email=${encodeURIComponent(email)}` : '/forgot-password')}>Reset password</WebButton>
        <WebButton variant="ghost" onClick={onBack}>Back to sign in</WebButton>
      </div>
    </>
  );
}

interface MasjidChoiceProps {
  masjids: MasjidRef[];
  isLoading: boolean;
  onChoose: (masjidId: string) => void;
  onBack: () => void;
}

function MasjidChoice({ masjids, isLoading, onChoose, onBack }: MasjidChoiceProps) {
  return (
    <div className="flex flex-col gap-[12px] w-full">
      <ul className="flex flex-col gap-[8px]">
        {masjids.map((masjid) => (
          <li key={masjid.id}>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => onChoose(masjid.id)}
              className="w-full text-left px-[16px] py-[12px] rounded-[12px] border border-[var(--color-border-default)] bg-white hover:border-[var(--color-border-brand)] transition-colors disabled:opacity-60"
            >
              <span className="block font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{masjid.name}</span>
              <span className="block font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{masjid.slug}.masjidguide.com</span>
            </button>
          </li>
        ))}
      </ul>
      <WebButton variant="ghost" onClick={onBack} className="self-start">
        Use a different account
      </WebButton>
    </div>
  );
}
