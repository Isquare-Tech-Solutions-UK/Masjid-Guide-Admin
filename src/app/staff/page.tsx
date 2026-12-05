'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import MasjidGuideLogo from '@/components/brand/MasjidGuideLogo';
import { ApiError } from '@/lib/api/client';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import {
  getStaffToken,
  listMasjidsApi,
  resendInviteApi,
  setMasjidStatusApi,
  staffLogout,
  type MasjidSummary,
  type OnboardingResult,
} from '@/lib/api/staff';
import MasjidTable from './components/MasjidTable';
import OnboardMasjidForm from './components/OnboardMasjidForm';

/** Staff console: onboard masjids, suspend or reactivate them, resend invitations. */
export default function StaffPage() {
  const router = useRouter();
  const [masjids, setMasjids] = useState<MasjidSummary[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string>();
  const [error, setError] = useState<string>();

  const handleError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        staffLogout();
        router.replace('/staff/login');
        return;
      }
      setError(withRequestRef(messageOf(err, fallback), err));
    },
    [router]
  );

  const load = useCallback(async () => {
    try {
      const response = await listMasjidsApi();
      setMasjids(response.data);
    } catch (err) {
      handleError(err, 'Could not load the masjids.');
    }
  }, [handleError]);

  useEffect(() => {
    if (!getStaffToken()) {
      router.replace('/staff/login');
      return;
    }
    load();
  }, [load, router]);

  const onCreated = (result: OnboardingResult) => {
    setError(undefined);
    setNotice(
      result.adminCreated
        ? `${result.masjid.name} is set up. ${result.adminEmail} has been emailed a link to choose a password.`
        : `${result.masjid.name} is set up. ${result.adminEmail} already had an account and can now manage it too.`
    );
    load();
  };

  const onToggleStatus = async (masjid: MasjidSummary) => {
    const next = masjid.status === 'suspended' ? 'active' : 'suspended';
    if (next === 'suspended' && !window.confirm(`Suspend ${masjid.name}? Its apps, website, TV and console stop working until it is reactivated.`)) {
      return;
    }
    setBusyId(masjid.id);
    setError(undefined);
    try {
      const response = await setMasjidStatusApi(masjid.id, next);
      setMasjids((prev) => prev?.map((m) => (m.id === masjid.id ? response.data : m)) ?? null);
      setNotice(`${masjid.name} is now ${response.data.status}.`);
    } catch (err) {
      handleError(err, 'Could not change the status.');
    } finally {
      setBusyId(null);
    }
  };

  const onResendInvite = async (masjid: MasjidSummary, email: string) => {
    setBusyId(masjid.id);
    setError(undefined);
    try {
      await resendInviteApi(masjid.id, email);
      setNotice(`Invitation sent to ${email}.`);
    } catch (err) {
      handleError(err, 'Could not send the invitation.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--main-bg)]">
      <header className="bg-white border-b border-[var(--border-01)]">
        <div className="max-w-[1200px] mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <MasjidGuideLogo height={28} priority />
            <p className="font-inter text-[12px] text-[var(--neutral-600)] mt-1">Staff console</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              staffLogout();
              router.replace('/staff/login');
            }}
          >
            Sign out
          </Button>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col gap-8">
        {notice && (
          <div className="p-4 rounded-[12px] bg-green-50 border border-green-200">
            <p className="font-inter text-[14px] text-[var(--brand)]">{notice}</p>
          </div>
        )}
        {error && (
          <div className="p-4 rounded-[12px] bg-red-50 border border-red-200">
            <p className="font-inter text-[14px] text-[var(--error)]">{error}</p>
          </div>
        )}

        <section className="bg-white rounded-[16px] p-6 flex flex-col gap-4">
          <h2 className="font-inter font-semibold text-[20px] text-[var(--grey-800)]">Onboard a masjid</h2>
          <OnboardMasjidForm onCreated={onCreated} onSubmitStart={() => setNotice(undefined)} />
        </section>

        <section className="bg-white rounded-[16px] p-6 flex flex-col gap-4">
          <h2 className="font-inter font-semibold text-[20px] text-[var(--grey-800)]">Masjids</h2>
          {masjids === null ? (
            <p className="font-inter text-[14px] text-[var(--neutral-600)]">Loading…</p>
          ) : (
            <MasjidTable
              masjids={masjids}
              busyId={busyId}
              onToggleStatus={onToggleStatus}
              onResendInvite={onResendInvite}
            />
          )}
        </section>
      </main>
    </div>
  );
}
