'use client';

import { useState } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';
import SearchField from '@/components/ui/SearchField';
import { WebLinkButton } from '@/components/ui/WebButton';
import { HELP_VIDEOS, searchFaqs } from '@/lib/help-topics';
import { CALL_URL, VIDEOS_URL } from '@/lib/support';
import FaqItem from './FaqItem';

const heading = 'font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)]';

/** Help (Figma 11.02): search, short videos, common questions, and a call with our team. */
export default function HelpContent() {
  const [query, setQuery] = useState('');
  const faqs = searchFaqs(query);
  const searching = query.trim().length > 0;

  return (
    <div className="flex flex-col gap-[24px]">
      <SearchField value={query} onChange={setQuery} placeholder="Search help, e.g. prayer times" />

      {!searching && (
        <section className="flex flex-col gap-[12px]">
          <h3 className={heading}>Short videos</h3>
          <ul className="flex flex-col gap-[8px]">
            {HELP_VIDEOS.map((v) => (
              <li key={v.title}>
                <a
                  href={VIDEOS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-[12px] p-[12px] rounded-[12px] border border-[var(--color-border-default)] hover:bg-[var(--color-bg-hover)] transition-colors"
                >
                  <span className="size-[36px] shrink-0 rounded-full bg-[var(--color-bg-brand-subtle)] flex items-center justify-center">
                    <span aria-hidden="true" className="ml-[2px] border-y-[6px] border-y-transparent border-l-[10px] border-l-[var(--color-text-brand)]" />
                  </span>
                  <span className="flex-1 min-w-0 font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">{v.title}</span>
                  <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">{v.minutes} min</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Videos open in a new tab.</p>
        </section>
      )}

      <section className="flex flex-col gap-[4px]">
        <h3 className={heading}>{searching ? `Answers for “${query.trim()}”` : 'Common questions'}</h3>
        {faqs.length ? (
          <ul>
            {faqs.map((f) => <FaqItem key={f.question} faq={f} defaultOpen={searching && faqs.length === 1} />)}
          </ul>
        ) : (
          <p className="py-[12px] font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">
            Nothing matches that yet. Try other words, or give us a call.
          </p>
        )}
      </section>

      <section className="flex items-center gap-[12px] p-[16px] rounded-[16px] bg-[var(--color-bg-brand-subtle)]">
        <span className="size-[40px] shrink-0 rounded-full bg-[var(--color-bg-surface)] text-[var(--color-text-brand)] flex items-center justify-center">
          <MaskIcon src="/icons/access/mobile.svg" size={20} />
        </span>
        <div className="flex-1 min-w-0">
          <p className={heading}>Prefer to talk?</p>
          <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">Book a call and we’ll walk you through it.</p>
        </div>
        <WebLinkButton href={CALL_URL} external size="sm">Call</WebLinkButton>
      </section>
    </div>
  );
}
