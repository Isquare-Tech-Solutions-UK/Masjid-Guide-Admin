'use client';

import { useState } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';
import SearchField from '@/components/ui/SearchField';
import { WebLinkButton } from '@/components/ui/WebButton';
import { HELP_VIDEOS, searchFaqs, type HelpVideo } from '@/lib/help-topics';
import { CALL_URL, SUPPORT_PHONE, SUPPORT_PHONE_HOURS } from '@/lib/support';
import FaqItem from './FaqItem';
import VideoModal from './VideoModal';

const label = 'font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]';

/** Help (Figma 11.02): search, short videos, common questions, and a call with our volunteers. */
export default function HelpContent() {
  const [query, setQuery] = useState('');
  const [playing, setPlaying] = useState<HelpVideo | null>(null);
  const faqs = searchFaqs(query);
  const searching = query.trim().length > 0;

  return (
    <div className="flex flex-col gap-[24px]">
      <SearchField value={query} onChange={setQuery} placeholder="Search help — e.g. “change Jumu’ah time”" />

      {!searching && (
        <section className="flex flex-col gap-[10px]">
          <h3 className={label}>Watch how (1–2 minutes each)</h3>
          <ul className="flex flex-col gap-[10px]">
            {HELP_VIDEOS.map((v) => {
              const inner = (
                <>
                  <span
                    className={`w-[72px] h-[44px] shrink-0 rounded-[12px] flex items-center justify-center ${
                      v.url ? 'bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)]' : 'bg-[var(--color-bg-surface-subtle)] text-[var(--color-icon-secondary)]'
                    }`}
                  >
                    <MaskIcon src="/icons/filled/play.svg" size={18} />
                  </span>
                  <span className="flex-1 min-w-0 flex flex-col gap-[2px]">
                    <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{v.title}</span>
                    <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{v.url ? `${v.length} · video` : 'Coming soon'}</span>
                  </span>
                </>
              );
              const row = 'w-full text-left flex items-center gap-[12px] p-[10px] rounded-[16px] border border-[var(--color-border-default)]';
              return (
                <li key={v.title}>
                  {v.url ? (
                    <button type="button" onClick={() => setPlaying(v)} className={`${row} hover:bg-[var(--color-bg-hover)] transition-colors`}>
                      {inner}
                    </button>
                  ) : (
                    <div className={`${row} opacity-70`} aria-disabled="true">
                      {inner}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <VideoModal video={playing} onClose={() => setPlaying(null)} />

      <section className="flex flex-col">
        <h3 className={label}>{searching ? `Answers for “${query.trim()}”` : 'Common questions'}</h3>
        {faqs.length ? (
          <ul>
            {faqs.map((f, i) => <FaqItem key={f.question} faq={f} defaultOpen={searching ? faqs.length === 1 : i === 0} />)}
          </ul>
        ) : (
          <p className="py-[12px] font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
            Nothing matches that yet. Try other words, or give us a call.
          </p>
        )}
      </section>

      <section className="flex flex-col gap-[10px] p-[20px] rounded-[20px] bg-[var(--color-bg-brand-subtle)]">
        <div className="flex items-center gap-[10px]">
          <MaskIcon src="/icons/line/call.svg" size={20} className="shrink-0 text-[var(--color-text-brand)]" />
          <h3 className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]">Prefer to talk?</h3>
        </div>
        <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
          Our volunteers will walk you through it, step by step. {SUPPORT_PHONE_HOURS}.
        </p>
        <div>
          <WebLinkButton href={CALL_URL} external size="sm">Call {SUPPORT_PHONE}</WebLinkButton>
        </div>
      </section>
    </div>
  );
}
