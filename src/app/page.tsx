'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import SplashScreen from '@/components/SplashScreen';
import { useAuth } from '@/contexts/AuthContext';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  // Go on once the splash has shown and the sign-in check is done, whichever is last.
  useEffect(() => {
    if (showSplash || isLoading) return;
    router.replace(isAuthenticated ? '/dashboard' : '/login');
  }, [showSplash, isLoading, isAuthenticated, router]);

  if (showSplash) {
    // A short brand moment, not a wait: the sign-in check runs at the same time.
    return <SplashScreen onComplete={() => setShowSplash(false)} duration={600} />;
  }

  // If splash is done but auth is still loading, show a minimal loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[var(--brand)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return null;
}
