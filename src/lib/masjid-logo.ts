'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { getSettings } from '@/lib/api/settings';

/**
 * The signed-in masjid's logo, shared by every part of the dashboard that shows it
 * (the header, My Masjid, the previews). Loaded once per page load from /admin/settings
 * and updated in place after a new logo is uploaded, so the header changes with it.
 */
let logoUrl: string | null | undefined;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function setMasjidLogo(url: string | null | undefined) {
  logoUrl = url ?? null;
  emit();
}

/** Forget the logo, e.g. when the admin signs out, so the next masjid's logo loads fresh. */
export function resetMasjidLogo() {
  logoUrl = undefined;
  loading = null;
  emit();
}

function load() {
  if (logoUrl !== undefined || loading) return;
  loading = getSettings()
    .then((s) => setMasjidLogo(s.logoUrl))
    .catch(() => {
      loading = null;
    });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The masjid's logo URL: undefined while loading, null when it has none. */
export function useMasjidLogo(enabled = true): string | null | undefined {
  const url = useSyncExternalStore(subscribe, () => logoUrl, () => undefined);
  useEffect(() => {
    if (enabled) load();
  }, [enabled]);
  return url;
}
