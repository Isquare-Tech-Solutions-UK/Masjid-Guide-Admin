'use client';

import { useEffect, useState } from 'react';
import MasjidGuideLogo from '@/components/brand/MasjidGuideLogo';
import MaskIcon from '@/components/ui/MaskIcon';
import { useAuth } from '@/contexts/AuthContext';

interface SplashScreenProps {
  onComplete?: () => void;
  duration?: number;
}

/**
 * Splash while the dashboard opens (Figma 01.08): deep green with the
 * Rub el Hizb lattice, the masjid's logo tile and name, a loading line, and
 * "Powered by Masjid Guide" at the foot.
 */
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
      className={`fixed inset-0 z-50 overflow-hidden flex flex-col items-center justify-center pb-[36px] transition-opacity duration-500 ${
        fadeOut ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(50% 55.6% at 50% 50%, rgba(7,119,52,0.9) 0%, rgba(6,78,36,0) 100%), #064E24',
      }}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-55 pointer-events-none"
        style={{ backgroundImage: 'url(/patterns/rub-el-hizb-lattice.svg)', backgroundSize: '1440px 810px', backgroundRepeat: 'repeat' }}
      />
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: 'linear-gradient(180deg, rgba(6,78,36,0.85) 0%, rgba(6,78,36,0) 35%, rgba(6,78,36,0) 70%, rgba(6,78,36,0.95) 100%)' }}
      />

      <div className="relative flex flex-col items-center">
        <div className="size-[120px] rounded-[37.5px] bg-white flex items-center justify-center shadow-[0_16.8px_24px_rgba(0,26,10,0.35)]">
          <MaskIcon src="/icons/islamic/mosque-01.svg" size={68} className="text-[var(--color-bg-brand)]" />
        </div>
        <p className="mt-[31px] font-urbanist font-bold text-[40px] leading-[48px] tracking-[-1px] text-white text-center">
          {masjid?.name ?? 'Masjid Guide'}
        </p>
        <p className="mt-[8px] font-inter font-medium text-[18px] leading-[24px] text-[var(--color-text-on-brand-muted)] text-center">
          Admin dashboard
        </p>
        <div className="mt-[50px] h-[4px] w-[240px] rounded-[2px] bg-white/20 overflow-hidden" role="progressbar" aria-label="Opening the dashboard">
          <div
            className="h-full rounded-[2px] bg-white"
            style={{ animation: `splashFill ${duration}ms ease-out forwards` }}
          />
        </div>
      </div>

      <div className="absolute bottom-[40px] left-1/2 -translate-x-1/2 flex items-center gap-[10px] px-[20px] py-[10px]">
        <span className="font-inter font-medium text-[15px] tracking-[0.3px] text-[var(--color-text-on-brand-muted)] whitespace-nowrap">Powered by</span>
        <MasjidGuideLogo variant="dark" height={25} priority />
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
