import type { ReactNode } from 'react';
import MasjidGuideLogo from '@/components/brand/MasjidGuideLogo';
import MaskIcon from '@/components/ui/MaskIcon';

const CHANNELS = [
  { icon: '/icons/line/mobile.svg', w: 20, h: 25, text: 'Mobile app — your own, in your name' },
  { icon: '/icons/access/global.svg', w: 20, h: 20, text: 'Website — live the same day' },
  { icon: '/icons/line/monitor-mobbile.svg', w: 20, h: 20, text: 'Masjid TV — on any TV screen' },
];

/**
 * Sign-in and password screens (Figma 01 · Access): the Masjid Guide brand
 * panel on the left, the form column on the right. The panel hides on
 * narrow screens.
 */
export default function AccessLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex bg-[var(--color-bg-canvas)]">
      <aside className="hidden lg:flex relative overflow-hidden basis-[43%] shrink-0 flex-col justify-between gap-[48px] p-[64px] bg-[var(--color-bg-brand)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icons/islamic/rub-el-hizb.svg"
          alt=""
          width={432}
          height={432}
          className="absolute left-[42%] top-[47%] pointer-events-none select-none"
        />

        <MasjidGuideLogo variant="dark" height={44} priority className="relative self-start" />

        <div className="relative flex flex-col gap-[16px]">
          <p className="font-urbanist font-bold text-[11px] leading-[14px] tracking-[0.8px] uppercase text-[var(--color-text-on-brand-muted)]">
            Admin
          </p>
          <p className="font-urbanist font-bold text-[40px] leading-[48px] tracking-[-1px] text-[var(--color-text-on-brand)] max-w-[492px]">
            Run your masjid’s app, website and screens from one place.
          </p>
          <ul className="flex flex-col gap-[10px]">
            {CHANNELS.map((c) => (
              <li key={c.text} className="flex items-center gap-[10px]">
                <span className="w-[20px] flex justify-center shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.icon} alt="" width={c.w} height={c.h} />
                </span>
                <span className="font-inter font-medium text-[16px] leading-[24px] text-[var(--color-text-on-brand)]">{c.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-[10px] p-[16px] rounded-[16px] border border-[var(--color-border-on-brand)] bg-[var(--color-bg-on-brand-subtle)]">
          <MaskIcon src="/icons/line/heart.svg" size={18} className="text-[var(--color-text-on-brand)] shrink-0" />
          <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-on-brand)]">
            Built for masjids by iSquare Tech Solutions.
          </p>
        </div>
      </aside>

      <main className="flex-1 flex items-center justify-center px-[24px] sm:px-[64px] xl:px-[140px] py-[48px]">
        <div className="w-full max-w-[540px] flex flex-col items-start gap-[28px]">
          <div className="lg:hidden">
            <MasjidGuideLogo height={32} priority />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

/** Title and line under it, at the top of the form column. */
export function AccessHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-[8px] w-full">
      <h1 className="font-urbanist font-bold text-[32px] leading-[40px] tracking-[-0.5px] text-[var(--color-text-primary)]">{title}</h1>
      {children && <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">{children}</p>}
    </div>
  );
}

/** Round brand-tint well with a 32 px icon, above a result heading. */
export function IconWell({ icon }: { icon: string }) {
  return (
    <div className="size-[64px] rounded-full bg-[var(--color-bg-brand-subtle)] flex items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={icon} alt="" width={32} height={32} />
    </div>
  );
}

/** White card with a short title and a line of advice. */
export function TipCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="w-full flex flex-col gap-[4px] p-[20px] rounded-[16px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
      <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{title}</p>
      <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{children}</p>
    </div>
  );
}

/** The footer line of every access screen. */
export function AccessLegal() {
  const link = 'text-[var(--color-text-secondary)] hover:underline';
  return (
    <div className="flex flex-wrap gap-[16px] font-inter text-[12px] leading-[16px]">
      <span className="text-[var(--color-text-tertiary)]">© {new Date().getFullYear()} Masjid Guide</span>
      <a className={link} href="https://masjidguide.com/terms">Terms</a>
      <a className={link} href="https://masjidguide.com/privacy">Privacy</a>
      <a className={link} href="https://masjidguide.com/help">Help centre</a>
    </div>
  );
}
