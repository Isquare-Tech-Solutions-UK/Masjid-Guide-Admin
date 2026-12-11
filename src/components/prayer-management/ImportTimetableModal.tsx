'use client';

import React, { useCallback, useRef, useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import { downloadTimetableTemplate, importTimetable, previewTimetable } from '@/lib/api/prayer-times';
import { ApiError } from '@/lib/api/client';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import { fromIso } from '@/lib/prayer-day';
import type { TimetableImportResult, TimetableProblem } from '@/types/prayer-times';

interface ImportTimetableModalProps {
  onClose: () => void;
  /** Called after days were saved, so the page can reload. */
  onImported: (result: TimetableImportResult) => void;
}

/** The template's columns, as the server reads them. */
const COLUMNS = 'date, fajr_start, fajr_jamaah, sunrise, zuhr_start, zuhr_jamaah, asr_start, asr_jamaah, maghrib_start, maghrib_jamaah, isha_start, isha_jamaah, hijri_date, jumuah_1_khutbah, jumuah_1_jamaah (up to 3 Jumu’ah)';
const PROBLEMS_SHOWN = 50;

type Step =
  | { kind: 'pick' }
  | { kind: 'checking'; file: File }
  | { kind: 'checked'; file: File; result: TimetableImportResult }
  | { kind: 'importing'; file: File; result: TimetableImportResult };

const day = (iso: string | null) => (iso ? fromIso(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
const plural = (n: number, word: string) => `${n.toLocaleString()} ${word}${n === 1 ? '' : 's'}`;
const size = (bytes: number) => (bytes < 1024 ? `${bytes} B` : `${Math.round(bytes / 1024)} KB`);

/**
 * Import a whole timetable from a CSV (Figma 03.04). The file is checked
 * first; rows with problems are listed and skipped, the rest are saved.
 */
export default function ImportTimetableModal({ onClose, onImported }: ImportTimetableModalProps) {
  const [step, setStep] = useState<Step>({ kind: 'pick' });
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const busy = step.kind === 'checking' || step.kind === 'importing';

  const check = useCallback(async (file: File) => {
    setError(null);
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Choose a .csv file. In Excel or Google Sheets, use “Save as” or “Download” and pick CSV.');
      return;
    }
    setStep({ kind: 'checking', file });
    try {
      setStep({ kind: 'checked', file, result: await previewTimetable(file) });
    } catch (err) {
      setStep({ kind: 'pick' });
      setError(withRequestRef(messageOf(err, 'The file could not be checked.'), err));
    }
  }, []);

  const pick = () => inputRef.current?.click();

  const doImport = async () => {
    if (step.kind !== 'checked') return;
    setError(null);
    setStep({ kind: 'importing', file: step.file, result: step.result });
    try {
      const result = await importTimetable(step.file, step.result.problems.length > 0);
      onImported(result);
    } catch (err) {
      const problems = err instanceof ApiError ? (err.details?.problems as TimetableProblem[] | undefined) : undefined;
      setStep({ kind: 'checked', file: step.file, result: problems ? { ...step.result, ready: false, problems } : step.result });
      setError(withRequestRef(messageOf(err, 'The timetable could not be imported.'), err));
    }
  };

  const template = async () => {
    setError(null);
    try {
      await downloadTimetableTemplate();
    } catch (err) {
      setError(withRequestRef(messageOf(err, 'The template could not be downloaded.'), err));
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && !busy) check(file);
  };

  const result = step.kind === 'checked' || step.kind === 'importing' ? step.result : null;
  const file = step.kind === 'pick' ? null : step.file;
  const goodDays = result?.rows ?? 0;

  return (
    <WebModal
      isOpen
      onClose={busy ? () => {} : onClose}
      title="Import a timetable"
      subtitle="Upload a CSV with one row per day. We’ll check it before anything changes in the app."
      footerNote={
        <>
          Need a starting point?{' '}
          <button type="button" onClick={template} className="text-[var(--color-text-brand)] font-medium hover:underline">Download the template</button>.
        </>
      }
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose} disabled={busy}>Cancel</WebButton>
          <WebButton onClick={doImport} isLoading={step.kind === 'importing'} disabled={step.kind !== 'checked' || goodDays === 0}>
            {goodDays > 0 ? `Import ${plural(goodDays, 'day')}` : 'Import'}
          </WebButton>
        </>
      }
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) check(f); e.target.value = ''; }}
      />

      {file ? (
        <div className="flex items-center gap-[12px] p-[16px] rounded-[16px] bg-[var(--color-bg-canvas)]">
          <span className="size-[40px] shrink-0 rounded-full bg-[var(--color-bg-brand-subtle)] flex items-center justify-center">
            <MaskIcon src="/icons/line/document-download.svg" size={20} className="text-[var(--color-text-brand)]" />
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] truncate">{file.name}</p>
            <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">
              {step.kind === 'checking' ? 'Checking…' : `${result ? plural(result.rows + new Set(result.problems.filter((p) => p.row > 1).map((p) => p.row)).size, 'row') + ' · ' : ''}${size(file.size)} · uploaded just now`}
            </p>
          </div>
          <button type="button" onClick={pick} disabled={busy} className="h-[32px] px-[12px] rounded-[8px] font-inter font-medium text-[13px] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)] disabled:opacity-40">
            Replace
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`flex flex-col items-center gap-[8px] px-[16px] py-[32px] rounded-[16px] border border-dashed transition-colors
            ${dragging ? 'border-[var(--color-border-brand)] bg-[var(--color-bg-brand-subtle)]' : 'border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] hover:border-[var(--color-border-brand)]'}`}
        >
          <MaskIcon src="/icons/line/document-download.svg" size={20} className="text-[var(--color-text-brand)]" />
          <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">Choose a CSV file or drop it here</span>
          <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Times can be 13:15 or 1:15 pm; dates 2026-12-05 or 05/12/2026.</span>
        </button>
      )}

      {result && goodDays > 0 && (
        <div className="flex items-center gap-[10px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-brand-subtle)]">
          <MaskIcon src="/icons/line/tick-circle.svg" size={20} className="text-[var(--color-text-brand)] shrink-0" />
          <p className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-brand)]">
            {plural(goodDays, 'day')} {goodDays === 1 ? 'is' : 'are'} ready to import ({result.firstDate === result.lastDate ? day(result.firstDate) : `${day(result.firstDate)} – ${day(result.lastDate)}`}).
            {result.updatedDays > 0 && ` ${plural(result.updatedDays, 'saved day')} will be replaced.`}
          </p>
        </div>
      )}

      {result && result.problems.length > 0 && (
        <>
          <div className="flex items-center gap-[10px] px-[16px] py-[12px] rounded-[12px] bg-[var(--color-bg-warning-subtle)]">
            <MaskIcon src="/icons/line/danger.svg" size={20} className="text-[var(--color-text-warning)] shrink-0" />
            <p className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-warning)]">
              {goodDays === 0
                ? 'Nothing in this file can be imported yet. Fix these and upload it again.'
                : `${plural(result.problems.length, 'row')} need${result.problems.length === 1 ? 's' : ''} attention. They’ll be skipped unless you fix and re-upload.`}
            </p>
          </div>
          <ul className="flex flex-col rounded-[12px] border border-[var(--color-border-default)] overflow-hidden max-h-[220px] overflow-y-auto">
            {result.problems.slice(0, PROBLEMS_SHOWN).map((p, i) => (
              <li key={i} className="flex gap-[12px] px-[16px] py-[10px] border-t first:border-t-0 border-[var(--color-border-default)] font-inter text-[13px] leading-[18px]">
                <span className="w-[64px] shrink-0 font-medium text-[var(--color-text-primary)]">{p.row <= 1 ? 'File' : `Row ${p.row}`}</span>
                <span className="text-[var(--color-text-danger)]">{p.message}</span>
              </li>
            ))}
            {result.problems.length > PROBLEMS_SHOWN && (
              <li className="px-[16px] py-[10px] border-t border-[var(--color-border-default)] font-inter text-[13px] text-[var(--color-text-secondary)]">
                And {result.problems.length - PROBLEMS_SHOWN} more.
              </li>
            )}
          </ul>
        </>
      )}

      <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Columns: {COLUMNS}</p>
      {error && <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{error}</p>}
    </WebModal>
  );
}
