'use client';

import { useState } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';
import SearchField from '@/components/ui/SearchField';
import { WebLinkButton } from '@/components/ui/WebButton';
import { HELP_VIDEOS, searchFaqs } from '@/lib/help-topics';
import { CALL_URL, SUPPORT_PHONE, SUPPORT_PHONE_HOURS, VIDEOS_URL } from '@/lib/support';
import FaqItem from './FaqItem';

const label = 'font-inter font-semibold text-[12px] leading-[16px] tracking-[0.4px] uppercase text-[var(--color-text-tertiary)]';

/** Help (Figma 11.02): search, short videos, common questions, and a call with our volunteers. */
export default function HelpContent() {
  const [query, setQuery] = useState('');
  const faqs = searchFaqs(query);
  const searching = query.trim().length > 0;

  return (
    <div className="flex flex-col gap-[24px]">
      <SearchField value={query} onChange={setQuery} placeholder="Search help — e.g. “change Jumu’ah time”" />

      {!searching && (
        <section className="flex flex-col gap-[10px]">
          <h3 className={label}>Watch how (1–2 minutes each)</h3>
          <ul className="flex flex-col gap-[10px]">
            {HELP_VIDEOS.map((v) => (
              <li key={v.title}>
                <a
                  href={VIDEOS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-[12px] p-[10px] rounded-[16px] border border-[var(--color-border-default)] hover:bg-[var(--color-bg-hover)] transition-colors"
                >
                  <span className="w-[72px] h-[44px] shrink-0 rounded-[12px] bg-[var(--color-bg-brand)] text-[var(--color-text-on-brand)] flex items-center justify-center">
                    <MaskIcon src="/icons/filled/play.svg" size={18} />
                  </span>
                  <span className="flex-1 min-w-0 flex flex-col gap-[2px]">
                    <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{v.title}</span>
                    <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{v.length} · video</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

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
