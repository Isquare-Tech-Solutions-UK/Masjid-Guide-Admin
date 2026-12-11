'use client';

import { Suspense, useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Header, { type NavKey } from '@/components/layout/Header';
import { useAuth } from '@/contexts/AuthContext';
import SessionExpiredModal from '@/components/auth/SessionExpiredModal';
import DemoBanner from '@/components/demo/DemoBanner';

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

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?clear');
    } else if (!isLoading && mustChoosePassword) {
      router.replace('/choose-password');
    }
  }, [isLoading, isAuthenticated, mustChoosePassword, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--main-bg)]">
        <div className="w-8 h-8 border-4 border-[var(--brand)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || mustChoosePassword) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--main-bg)]">
      <DemoBanner />
      <Suspense fallback={<Header activeNav={getActiveNav(pathname, null)} />}>
        <RoutedHeader pathname={pathname} />
      </Suspense>
      <main className="max-w-[1440px] mx-auto px-4 lg:px-8 py-8">{children}</main>
      <SessionExpiredModal />
    </div>
  );
}
