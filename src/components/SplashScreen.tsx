'use client';

import { useEffect, useState } from 'react';
import MasjidGuideLogo from '@/components/brand/MasjidGuideLogo';
import { useAuth } from '@/contexts/AuthContext';

interface SplashScreenProps {
  onComplete?: () => void;
  duration?: number;
}

/** Splash while the dashboard opens: white, the Masjid Guide logo, a loading line, and "Powered by Masjid Guide" at the foot. */
export default function SplashScreen({ onComplete, duration = 2500 }: SplashScreenProps) {
  const { masjid } = useAuth();
  const [isVisible, setIsVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => {
        setIsVisible(false);
        onComplete?.();
      }, 500);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden flex flex-col items-center justify-center pb-[36px] bg-white transition-opacity duration-500 ${
        fadeOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center">
        <MasjidGuideLogo height={64} priority />
        <p className="mt-[20px] font-inter font-medium text-[18px] leading-[24px] text-[var(--color-text-secondary)] text-center">
          {masjid?.name ? `${masjid.name} · Admin dashboard` : 'Admin dashboard'}
        </p>
        <div className="mt-[40px] h-[4px] w-[240px] rounded-[2px] bg-[var(--color-bg-brand-subtle)] overflow-hidden" role="progressbar" aria-label="Opening the dashboard">
          <div
            className="h-full rounded-[2px] bg-[var(--color-bg-brand)]"
            style={{ animation: `splashFill ${duration}ms ease-out forwards` }}
          />
        </div>
      </div>

      <div className="absolute bottom-[40px] left-1/2 -translate-x-1/2 flex items-center gap-[10px] px-[20px] py-[10px]">
        <span className="font-inter font-medium text-[15px] tracking-[0.3px] text-[var(--color-text-tertiary)] whitespace-nowrap">Powered by</span>
        <MasjidGuideLogo height={25} priority />
      </div>

      <style>{`
        @keyframes splashFill {
          from { width: 8%; }
          to   { width: 100%; }
        }
      `}</style>
    </div>
  );
}
