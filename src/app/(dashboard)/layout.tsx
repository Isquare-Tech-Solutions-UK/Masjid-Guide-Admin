'use client';

import { Suspense, useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Header, { type NavKey } from '@/components/layout/Header';
import { useAuth } from '@/contexts/AuthContext';
import SessionExpiredModal from '@/components/auth/SessionExpiredModal';
import DemoBanner from '@/components/demo/DemoBanner';
import QuickTour from '@/components/onboarding/QuickTour';
import { ONBOARDING_PATH, onboardingPending } from '@/lib/onboarding';

function getActiveNav(pathname: string, tab: string | null): NavKey | null {
  if (pathname.startsWith('/account')) return null;
  if (pathname.startsWith('/prayer-management')) return 'prayer';
  if (pathname.startsWith('/announcements')) return 'announcements';
  if (pathname.startsWith('/events')) return tab === 'announcements' ? 'announcements' : 'events';
  if (pathname.startsWith('/campaigns')) return 'donations';
  // My Masjid covers the masjid's details, its app and website, and its TV screens.
  if (pathname.startsWith('/settings') || pathname.startsWith('/tv')) return 'masjid';
  return 'home';
}

/** Home with `?tour=1` (from "Take a quick tour", 13.07) shows the one-tip tour (13.09). */
function TourFromQuery({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  if (pathname !== '/dashboard' || searchParams.get('tour') !== '1') return null;
  return <QuickTour onClose={() => router.replace('/dashboard')} />;
}

/** Events and announcements share one page; its tab lives in `?tab=`. */
function RoutedHeader({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();
  return <Header activeNav={getActiveNav(pathname, searchParams.get('tab'))} />;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();
  // Still on the temporary password from our team: choose one first (13.01).
  const mustChoosePassword = Boolean(user?.mustChangePassword);
  // Then our team's set-up, until they finish or skip it (13.02).
  const mustOnboard = !mustChoosePassword && onboardingPending(user);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?clear');
    } else if (!isLoading && mustChoosePassword) {
      router.replace('/choose-password');
    } else if (!isLoading && mustOnboard) {
      router.replace(ONBOARDING_PATH);
    }
  }, [isLoading, isAuthenticated, mustChoosePassword, mustOnboard, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--main-bg)]">
        <div className="w-8 h-8 border-4 border-[var(--brand)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || mustChoosePassword || mustOnboard) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--main-bg)]">
      <DemoBanner />
      <Suspense fallback={<Header activeNav={getActiveNav(pathname, null)} />}>
        <RoutedHeader pathname={pathname} />
      </Suspense>
      <main className="max-w-[1440px] mx-auto px-4 lg:px-8 py-8">{children}</main>
      <Suspense fallback={null}>
        <TourFromQuery pathname={pathname} />
      </Suspense>
      <SessionExpiredModal />
    </div>
  );
}
