'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import MasjidGuideLogo from '@/components/brand/MasjidGuideLogo';
import { staffLoginApi } from '@/lib/api/staff';
import { messageOf, withRequestRef } from '@/lib/api/errors';

/** Sign-in for iSquare staff. Masjid admins use /login. */
export default function StaffLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your email and password');
      return;
    }
    setIsLoading(true);
    setError(undefined);
    try {
      await staffLoginApi(email.trim(), password);
      router.push('/staff');
    } catch (err) {
      setError(withRequestRef(messageOf(err, 'Could not sign in. Please try again.'), err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-[448px] p-6 flex flex-col gap-6">
        <MasjidGuideLogo height={36} priority />
        <div>
          <p className="font-inter text-[16px] text-[var(--brand)] mb-1">Masjid Guide staff</p>
          <h1 className="font-inter font-semibold text-[32px] text-[var(--grey-800)]">Sign in</h1>
        </div>
        {error && (
          <div className="p-4 rounded-[12px] bg-red-50 border border-red-200">
            <p className="font-inter text-[14px] text-[var(--error)]">{error}</p>
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            showPasswordToggle
            autoComplete="current-password"
          />
          <Button type="submit" variant="primary" size="md" fullWidth isLoading={isLoading}>
            Sign In
          </Button>
        </form>
      </div>
    </div>
  );
}
