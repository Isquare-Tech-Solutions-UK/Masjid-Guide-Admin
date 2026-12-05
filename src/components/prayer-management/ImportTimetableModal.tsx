'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import ModalCloseButton from '@/components/ui/ModalCloseButton';
import { downloadTimetableTemplate, importTimetable, previewTimetable } from '@/lib/api/prayer-times';
import { ApiError } from '@/lib/api/client';
import { messageOf, withRequestRef } from '@/lib/api/errors';
import type { TimetableImportResult, TimetableProblem } from '@/types/prayer-times';

interface ImportTimetableModalProps {
    onClose: () => void;
    /** Called after days were saved, so the page can reload. */
    onImported: () => void;
}

/** How many problems to list before "and N more". */
const PROBLEMS_SHOWN = 50;

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDate(iso: string | null): string {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-').map(Number);
    return `${d} ${MONTHS_SHORT[m - 1]} ${y}`;
}

function plural(n: number, word: string): string {
    return `${n.toLocaleString()} ${word}${n === 1 ? '' : 's'}`;
}

type Step =
    | { kind: 'pick' }
    | { kind: 'checking'; file: File }
    | { kind: 'checked'; file: File; result: TimetableImportResult }
    | { kind: 'importing'; file: File; result: TimetableImportResult }
    | { kind: 'imported'; result: TimetableImportResult };

/**
 * Import a prayer timetable from a CSV: download the template, drop in the
 * filled-in file, see every problem by row and how many days are new or will
 * be overwritten, then import. Nothing is saved while the file has problems.
 */
export default function ImportTimetableModal({ onClose, onImported }: ImportTimetableModalProps) {
    const [step, setStep] = useState<Step>({ kind: 'pick' });
    const [error, setError] = useState<string | null>(null);
    const [dragging, setDragging] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const busy = step.kind === 'checking' || step.kind === 'importing';

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !busy) onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose, busy]);

    const check = useCallback(async (file: File) => {
        setError(null);
        if (!file.name.toLowerCase().endsWith('.csv')) {
            setError('Choose a .csv file. In Excel or Google Sheets, use "Save as" or "Download" and pick CSV.');
            return;
        }
        setStep({ kind: 'checking', file });
        try {
            const result = await previewTimetable(file);
            setStep({ kind: 'checked', file, result });
        } catch (err) {
            setStep({ kind: 'pick' });
            setError(withRequestRef(messageOf(err, 'The file could not be checked.'), err));
        }
    }, []);

    const handleImport = async () => {
        if (step.kind !== 'checked') return;
        setError(null);
        setStep({ kind: 'importing', file: step.file, result: step.result });
        try {
            const result = await importTimetable(step.file);
            setStep({ kind: 'imported', result });
            onImported();
        } catch (err) {
            // The file changed between check and import, or a day failed to save.
            const problems = err instanceof ApiError ? (err.details?.problems as TimetableProblem[] | undefined) : undefined;
            if (problems) {
                setStep({ kind: 'checked', file: step.file, result: { ...step.result, ready: false, problems } });
            } else {
                setStep({ kind: 'checked', file: step.file, result: step.result });
            }
            setError(withRequestRef(messageOf(err, 'The timetable could not be imported.'), err));
        }
    };

    const handleTemplate = async () => {
        setError(null);
        setDownloading(true);
        try {
            await downloadTimetableTemplate();
        } catch (err) {
            setError(withRequestRef(messageOf(err, 'The template could not be downloaded.'), err));
        } finally {
            setDownloading(false);
        }
    };

    const pickAnother = () => {
        setError(null);
        setStep({ kind: 'pick' });
        if (inputRef.current) inputRef.current.value = '';
    };

    const onDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file && !busy) check(file);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={busy ? undefined : onClose} />

            <div className="relative bg-white rounded-[24px] w-full max-w-[720px] max-h-[90vh] shadow-2xl border border-[var(--border-01)] p-[24px] flex flex-col gap-[20px]">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <h2 className="font-inter font-bold text-[24px] text-[#1f1f1f] leading-normal">Import timetable</h2>
                        <p className="font-inter text-[14px] text-[#666d80]">
                            One row per day. Days already saved are replaced, past or future.
                        </p>
                    </div>
                    <ModalCloseButton onClick={onClose} disabled={busy} />
                </div>

                {/* Step 1: template */}
                {step.kind !== 'imported' && (
                    <div className="flex items-center justify-between gap-4 rounded-[12px] bg-[rgba(7,119,52,0.05)] px-4 py-3">
                        <p className="font-inter text-[14px] text-[#4b4b4b]">
                            Start from the template. Times can be 24-hour (13:15) or 12-hour (1:15 pm); dates 2026-12-05 or 05/12/2026.
                        </p>
                        <button
                            type="button"
                            onClick={handleTemplate}
                            disabled={downloading}
                            className="shrink-0 h-[40px] px-4 rounded-[10px] border border-[var(--brand)] text-[var(--brand)] font-inter font-medium text-[14px] hover:bg-white transition-colors cursor-pointer disabled:opacity-50"
                        >
                            {downloading ? 'Downloading…' : 'Download template'}
                        </button>
                    </div>
                )}

                {/* Step 2: file */}
                {(step.kind === 'pick' || step.kind === 'checking') && (
                    <label
                        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={onDrop}
                        className={`flex flex-col items-center justify-center gap-2 rounded-[16px] border-2 border-dashed px-6 py-10 text-center transition-colors
                            ${dragging ? 'border-[var(--brand)] bg-[rgba(7,119,52,0.05)]' : 'border-[var(--border-01)]'}
                            ${step.kind === 'checking' ? 'cursor-wait' : 'cursor-pointer hover:border-[var(--brand)]'}`}
                    >
                        <input
                            ref={inputRef}
                            type="file"
                            accept=".csv,text/csv"
                            className="hidden"
                            disabled={step.kind === 'checking'}
                            onChange={(e) => { const f = e.target.files?.[0]; if (f) check(f); }}
                        />
                        {step.kind === 'checking' ? (
                            <span className="font-inter font-medium text-[16px] text-[#4b4b4b]">Checking {step.file.name}…</span>
                        ) : (
                            <>
                                <span className="font-inter font-semibold text-[16px] text-[#1f1f1f]">Drop the filled-in CSV here</span>
                                <span className="font-inter text-[14px] text-[#666d80]">or click to choose a file</span>
                            </>
                        )}
                    </label>
                )}

                {/* Step 3: what the check found */}
                {(step.kind === 'checked' || step.kind === 'importing') && (
                    <CheckSummary fileName={step.file.name} result={step.result} />
                )}

                {step.kind === 'imported' && (
                    <div className="flex flex-col gap-2 rounded-[12px] bg-[rgba(7,119,52,0.08)] px-4 py-4">
                        <p className="font-inter font-semibold text-[16px] text-[var(--brand)]">
                            Imported {plural(step.result.rows, 'day')}
                        </p>
                        <p className="font-inter text-[14px] text-[#4b4b4b]">
                            {formatDate(step.result.firstDate)} to {formatDate(step.result.lastDate)}:{' '}
                            {plural(step.result.newDays, 'new day')}, {plural(step.result.updatedDays, 'day')} replaced.
                            Members were sent one notification that the times changed.
                        </p>
                    </div>
                )}

                {error && (
                    <p role="alert" className="font-inter text-[14px] text-[#d92d20]">{error}</p>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3">
                    {step.kind === 'imported' ? (
                        <button type="button" onClick={onClose} className="h-[44px] px-6 bg-[var(--brand)] text-white rounded-[12px] font-inter font-medium text-[16px] hover:opacity-90 cursor-pointer">
                            Done
                        </button>
                    ) : (
                        <>
                            {(step.kind === 'checked' || step.kind === 'importing') && (
                                <button
                                    type="button"
                                    onClick={pickAnother}
                                    disabled={busy}
                                    className="h-[44px] px-6 rounded-[12px] border border-[var(--border-01)] font-inter font-medium text-[16px] text-[#4b4b4b] hover:border-[var(--brand)] cursor-pointer disabled:opacity-50"
                                >
                                    Choose another file
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={handleImport}
                                disabled={step.kind !== 'checked' || !step.result.ready}
                                className="h-[44px] px-6 bg-[var(--brand)] text-white rounded-[12px] font-inter font-medium text-[16px] hover:opacity-90 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {step.kind === 'importing'
                                    ? 'Importing…'
                                    : step.kind === 'checked' && step.result.ready
                                        ? `Import ${plural(step.result.rows, 'day')}`
                                        : 'Import'}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

/** The result of checking a file: ready with what will change, or the problems to fix. */
function CheckSummary({ fileName, result }: { fileName: string; result: TimetableImportResult }) {
    if (result.ready) {
        return (
            <div className="flex flex-col gap-2 rounded-[12px] border border-[var(--border-01)] px-4 py-4">
                <p className="font-inter font-semibold text-[16px] text-[#1f1f1f]">
                    {fileName} is ready: {plural(result.rows, 'day')}
                </p>
                <p className="font-inter text-[14px] text-[#4b4b4b]">
                    {formatDate(result.firstDate)} to {formatDate(result.lastDate)}.{' '}
                    {plural(result.newDays, 'new day')}
                    {result.updatedDays > 0 && (
                        <>, <span className="font-semibold text-[#b54708]">{plural(result.updatedDays, 'saved day')} will be replaced</span></>
                    )}.
                </p>
            </div>
        );
    }

    const shown = result.problems.slice(0, PROBLEMS_SHOWN);
    const more = result.problems.length - shown.length;
    return (
        <div className="flex flex-col gap-3 min-h-0">
            <p className="font-inter font-semibold text-[16px] text-[#d92d20]">
                {result.problems.length === 0
                    ? `${fileName} has no days in it.`
                    : `${plural(result.problems.length, 'problem')} in ${fileName}. Fix ${result.problems.length === 1 ? 'it' : 'them'} and choose the file again; nothing has been saved.`}
            </p>
            {shown.length > 0 && (
                <ul className="flex flex-col divide-y divide-[var(--border-01)] rounded-[12px] border border-[var(--border-01)] overflow-y-auto max-h-[320px]">
                    {shown.map((p, i) => (
                        <li key={i} className="flex gap-3 px-4 py-2 font-inter text-[14px]">
                            <span className="shrink-0 w-[64px] font-semibold text-[#4b4b4b]">Row {p.row}</span>
                            <span className="text-[#1f1f1f]">{p.message}</span>
                        </li>
                    ))}
                    {more > 0 && (
                        <li className="px-4 py-2 font-inter text-[14px] text-[#666d80]">…and {plural(more, 'more problem')}</li>
                    )}
                </ul>
            )}
        </div>
    );
}
