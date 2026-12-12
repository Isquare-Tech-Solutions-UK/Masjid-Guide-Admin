'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import HelpPanel from '@/components/help/HelpPanel';
import SessionExpiredModal from '@/components/auth/SessionExpiredModal';
import OnboardingTopBar from '@/components/onboarding/OnboardingTopBar';
import OnboardingSteps from '@/components/onboarding/OnboardingSteps';
import WelcomeStep from '@/components/onboarding/WelcomeStep';
import DetailsStep from '@/components/onboarding/DetailsStep';
import PrayerStep from '@/components/onboarding/PrayerStep';
import DonationsStep from '@/components/onboarding/DonationsStep';
import ChannelsStep from '@/components/onboarding/ChannelsStep';
import AllSetCard from '@/components/onboarding/AllSetCard';
import SkipSetupModal from '@/components/onboarding/SkipSetupModal';
import { saveOnboarding, type OnboardingUpdate } from '@/lib/api/onboarding';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { useMasjidLogo } from '@/lib/masjid-logo';
import { ALL_SET, LAST_STEP, TOUR_PATH, firstNameOf, onboardingPending, onboardingStepsFor } from '@/lib/onboarding';
import { getChannels } from '@/lib/api/channels';
import { hasApplication } from '@/lib/plans';
import type { ChannelsOverview } from '@/types/channels';

/**
 * MG Dashboard 13 · Admin onboarding: a one-time set-up on an admin's first
 * sign-in after our team creates the masjid. Welcome (13.02), 4 checks
 * (13.03–13.06), then All set (13.07). Each step is saved on the server, so the
 * next sign-in reopens the first unfinished one. Skip for now (13.08) or
 * finishing ends it; the main dashboard (01–12) is unchanged.
 */
export default function OnboardingPage() {
  const router = useRouter();
  const { user, masjid, isAuthenticated, isLoading, updateUser } = useAuth();
  const logoUrl = useMasjidLogo(isAuthenticated);
  // Starts at the saved place; ALL_SET shows after "Finish set-up".
  const [chosenStep, setStep] = useState<number | null>(null);
  const [masjidName, setMasjidName] = useState<string | null>(null);
  const [chosenLater, setDonationsLater] = useState<boolean | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [askSkip, setAskSkip] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [skipError, setSkipError] = useState<string>();
  const [channels, setChannels] = useState<ChannelsOverview | null>(null);
  useEffect(() => {
    let live = true;
    getChannels().then((c) => { if (live) setChannels(c); }).catch(() => undefined);
    return () => { live = false; };
  }, []);
  const steps = onboardingStepsFor(channels?.setupSteps, channels ? hasApplication(channels) : true);
  const closeHelp = useCallback(() => setShowHelp(false), []);

  const pending = onboardingPending(user);
  const step = chosenStep ?? (pending && user?.onboarding ? Math.min(user.onboarding.step, LAST_STEP) : null);
  const donationsLater = chosenLater ?? user?.onboarding?.donationsLater ?? false;
  const finished = step === ALL_SET;

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) router.replace('/login?clear');
    else if (user?.mustChangePassword) router.replace('/choose-password');
    else if (!pending && !finished) router.replace('/dashboard');
  }, [isLoading, isAuthenticated, user?.mustChangePassword, pending, finished, router]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  /** Saves the change, then keeps the signed-in user in step with it. */
  const save = useCallback(async (update: OnboardingUpdate) => {
    const saved = await saveOnboarding(update);
    updateUser({ onboarding: saved });
    return saved;
  }, [updateUser]);

  /**
   * Moves on and saves it as the place to come back to. The save is
   * best-effort: if it fails they carry on, and the next sign-in reopens an
   * earlier step. Going back needs no save.
   */
  const goTo = async (next: number, extra: Omit<OnboardingUpdate, 'step'> = {}) => {
    await save({ step: Math.min(next, LAST_STEP), ...extra }).catch(() => undefined);
    setStep(next);
  };

  const skip = async () => {
    setSkipping(true);
    setSkipError(undefined);
    try {
      await save({ status: 'skipped' });
      router.replace('/dashboard');
    } catch (err) {
      setSkipError(withRequestRef(messageOf(err, 'That didn’t work. Try again.'), err));
      setSkipping(false);
    }
  };

  if (isLoading || !isAuthenticated || step === null || (!pending && !finished)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-canvas)]">
        <div className="w-8 h-8 border-4 border-[var(--brand)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const name = masjidName ?? masjid?.name ?? 'your masjid';
  const firstName = firstNameOf(user?.fullName);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg-canvas)]">
      <OnboardingTopBar
        masjidName={name}
        logoUrl={logoUrl}
        onHelp={() => setShowHelp(true)}
        onSkip={finished ? undefined : () => setAskSkip(true)}
      />
      <main className="flex flex-col items-center gap-[28px] px-[16px] pt-[48px] pb-[64px]">
        {step > 0 && <OnboardingSteps current={step} steps={steps} />}
        {step === 0 && (
          <WelcomeStep firstName={firstName} masjidName={name} onSkip={() => setAskSkip(true)} onStart={() => goTo(1)} steps={steps} />
        )}
        {step === 1 && (
          <DetailsStep
            onBack={() => setStep(0)}
            onNext={async (savedName) => { setMasjidName(savedName); await goTo(2); }}
          />
        )}
        {step === 2 && <PrayerStep onBack={() => setStep(1)} onNext={() => goTo(3)} />}
        {step === 3 && (
          <DonationsStep
            onBack={() => setStep(2)}
            onNext={async () => { setDonationsLater(false); await goTo(4, { donationsLater: false }); }}
            onLater={async () => { setDonationsLater(true); await goTo(4, { donationsLater: true }); }}
          />
        )}
        {step === 4 && (
          <ChannelsStep
            onBack={() => setStep(3)}
            onFinish={async () => { await save({ step: LAST_STEP, status: 'done' }); setStep(ALL_SET); }}
          />
        )}
        {finished && (
          <AllSetCard
            firstName={firstName}
            masjidName={name}
            donationsLater={donationsLater}
            onTour={() => router.replace(TOUR_PATH)}
            onHome={() => router.replace('/dashboard')}
          />
        )}
      </main>

      <SkipSetupModal
        isOpen={askSkip}
        skipping={skipping}
        error={skipError}
        onKeepGoing={() => { setAskSkip(false); setSkipError(undefined); }}
        onSkip={skip}
      />
      <HelpPanel isOpen={showHelp} onClose={closeHelp} />
      <SessionExpiredModal />
    </div>
  );
}
