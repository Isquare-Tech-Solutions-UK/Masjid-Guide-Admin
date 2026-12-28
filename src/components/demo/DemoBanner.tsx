'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getLiveDemo, type LiveDemo } from '@/lib/api/demo';

const BOOK_URL = 'https://masjidguide.com/book';

function minutesLeft(nextResetAt: string, now: number): number {
    return Math.max(0, Math.ceil((new Date(nextResetAt).getTime() - now) / 60_000));
}

function resetsIn(minutes: number): string {
    if (minutes <= 1) return 'Resets in a minute.';
    if (minutes < 60) return `Resets in ${minutes} min.`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `Resets in ${h} h${m ? ` ${m} min` : ''}.`;
}

/**
 * Admin 01.10: a saffron strip over the dashboard while someone is signed in
 * with the shared live demo login, so they know others see their changes.
 */
export default function DemoBanner() {
    const { user } = useAuth();
    const [demo, setDemo] = useState<LiveDemo | null>(null);
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        let cancelled = false;
        getLiveDemo()
            .then((d) => !cancelled && setDemo(d))
            .catch(() => !cancelled && setDemo(null));
        return () => {
            cancelled = true;
        };
    }, []);

    const isDemo = !!demo?.enabled && !!demo.email && user?.email?.toLowerCase() === demo.email.toLowerCase();

    useEffect(() => {
        if (!isDemo) return;
        const id = setInterval(() => setNow(Date.now()), 30_000);
        return () => clearInterval(id);
    }, [isDemo]);

    if (!isDemo) return null;
    const minutes = demo?.nextResetAt ? minutesLeft(demo.nextResetAt, now) : null;

    return (
        <div role="status" className="bg-[#e8a33d] text-[#14212b]">
            <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-center gap-3 text-[15px] font-semibold">
                    <span className="rounded-md bg-[#14212b] px-2 py-0.5 text-xs font-extrabold tracking-wide text-white">DEMO</span>
                    <span>
                        You’re in the live demo — shared with other visitors.{minutes !== null ? ` ${resetsIn(minutes)}` : ''}
                    </span>
                </p>
                <p className="flex items-center gap-3 text-[15px] font-semibold">
                    <span className="hidden sm:inline">Like what you see?</span>
                    <a href={BOOK_URL} target="_blank" rel="noopener" className="rounded-full bg-[#14212b] px-4 py-2 text-sm font-bold text-white hover:opacity-90">
                        Book a call
                    </a>
                </p>
            </div>
        </div>
    );
}
