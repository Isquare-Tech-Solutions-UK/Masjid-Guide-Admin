'use client';

import { useEffect, useState } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';
import { useAuth } from '@/contexts/AuthContext';
import { getMyMasjids } from '@/lib/api/account';
import { messageOf } from '@/lib/api/errors';
import type { MyMasjid } from '@/types/account';

/**
 * "Your masjids" in the account menu (MG-230): for someone who manages more
 * than one masjid with the same login. Nothing shows for a single masjid.
 */
export default function MasjidSwitcher({ onSwitching }: { onSwitching?: () => void }) {
  const { switchMasjid } = useAuth();
  const [masjids, setMasjids] = useState<MyMasjid[] | null>(null);
  const [switching, setSwitching] = useState<string | null>(null);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let cancelled = false;
    getMyMasjids()
      .then((list) => { if (!cancelled) setMasjids(list); })
      .catch(() => { if (!cancelled) setMasjids([]); });
    return () => { cancelled = true; };
  }, []);

  if (!masjids || masjids.length < 2) return null;

  const choose = async (m: MyMasjid) => {
    if (m.current || switching) return;
    setSwitching(m.id);
    setError(undefined);
    onSwitching?.();
    try {
      await switchMasjid(m.id);
    } catch (err) {
      setSwitching(null);
      setError(messageOf(err, 'We couldn’t switch masjid. Try again.'));
    }
  };

  return (
    <div className="py-[6px] border-b border-[var(--color-border-default)]">
      <p className="px-4 pt-[4px] pb-[6px] font-urbanist font-bold text-[11px] leading-[14px] tracking-[0.8px] uppercase text-[var(--color-text-tertiary)]">
        Your masjids
      </p>
      <ul>
        {masjids.map((m) => (
          <li key={m.id}>
            <button
              type="button"
              role="menuitemradio"
              aria-checked={m.current}
              disabled={switching !== null}
              onClick={() => choose(m)}
              className={`w-full flex items-center gap-[10px] px-4 py-[8px] text-left transition-colors ${m.current ? 'cursor-default' : 'hover:bg-[var(--color-bg-hover)]'} disabled:cursor-wait`}
            >
              <span className={`size-[28px] shrink-0 rounded-[8px] flex items-center justify-center ${m.current ? 'bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]' : 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]'}`}>
                <MaskIcon src="/icons/islamic/mosque-01.svg" size={16} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] truncate">{m.name}</span>
                <span className="block font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
                  {switching === m.id ? 'Switching…' : m.current ? `You’re here · ${m.role === 'owner' ? 'Owner' : 'Admin'}` : m.role === 'owner' ? 'Owner' : 'Admin'}
                </span>
              </span>
              {m.current && <MaskIcon src="/icons/ui/check.svg" size={16} className="shrink-0 text-[var(--color-text-brand)]" />}
            </button>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="px-4 pt-[4px] font-inter text-[12px] leading-[16px] text-[var(--color-text-danger)]">{error}</p>}
    </div>
  );
}
