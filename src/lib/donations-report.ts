import type { Donation } from '@/types';
import type { DonationsReport } from './api/campaigns';
import { methodLabel } from './campaign-format';

export interface ReportMeta {
  masjidName: string;
  /** "1 Oct 2026 – 31 Oct 2026" */
  period: string;
  /** "All campaigns" or one campaign's name. */
  scope: string;
  /** For the file name, e.g. "2026-10-01_2026-10-31". */
  slug: string;
}

const pounds = (n: number) => Number(n ?? 0).toFixed(2);
const gbp = (n: number) => `£${Number(n ?? 0).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function when(d: Donation, zone: string): { date: string; time: string } {
  const at = new Date(d.completedAt ?? d.createdAt ?? '');
  return {
    date: at.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: zone }),
    time: at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: zone }),
  };
}

/** Names were already hidden by the server when asked; anonymous donors always read "Anonymous". */
function donor(d: Donation): string {
  if (d.isAnonymous) return 'Anonymous';
  return d.donorName ?? '—';
}

function csvCell(v: string): string {
  // Quote everything and neutralise spreadsheet formulas.
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function reportCsv(report: DonationsReport): string {
  const head = ['Date', 'Time', 'Campaign', 'Donor', 'Amount (GBP)', 'Fee covered', 'Fee (GBP)', 'Method'];
  const rows = report.content.map((d) => {
    const w = when(d, report.timeZone);
    return [w.date, w.time, d.campaignTitle ?? '', donor(d), pounds(d.amount), d.coverFee ? 'Yes' : 'No', pounds(d.processingFee ?? 0), methodLabel(d.paymentMethod)];
  });
  rows.push(['', '', '', 'Total', pounds(report.total), '', '', '']);
  return [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
}

export function downloadReportCsv(report: DonationsReport, meta: ReportMeta) {
  // BOM so Excel reads the £ sign correctly.
  save(new Blob(['﻿' + reportCsv(report)], { type: 'text/csv;charset=utf-8' }), `donations_${meta.slug}.csv`);
}

export async function downloadReportPdf(report: DonationsReport, meta: ReportMeta) {
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.setTextColor(13, 13, 18);
  doc.text(`${meta.masjidName} · Donations report`, 14, 20);
  doc.setFontSize(10);
  doc.setTextColor(102, 109, 128);
  doc.text(`${meta.period} · ${meta.scope}`, 14, 28);
  doc.text(`${report.count} successful donations · ${gbp(report.total)}`, 14, 34);

  autoTable(doc, {
    startY: 42,
    head: [['Date', 'Campaign', 'Donor', 'Amount', 'Fee covered', 'Method']],
    body: report.content.map((d) => {
      const w = when(d, report.timeZone);
      return [`${w.date} ${w.time}`, d.campaignTitle ?? '', donor(d), gbp(d.amount), d.coverFee ? 'Yes' : 'No', methodLabel(d.paymentMethod)];
    }),
    foot: [['', '', 'Total', gbp(report.total), '', '']],
    headStyles: { fillColor: [7, 119, 52], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    footStyles: { fillColor: [246, 247, 249], textColor: [13, 13, 18], fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 9, textColor: [54, 57, 74] },
    alternateRowStyles: { fillColor: [246, 250, 247] },
    margin: { left: 14, right: 14 },
  });

  type WithLastAutoTable = { lastAutoTable?: { finalY?: number } };
  const finalY = (doc as typeof doc & WithLastAutoTable).lastAutoTable?.finalY ?? 200;
  doc.setFontSize(8);
  doc.setTextColor(102, 109, 128);
  doc.text('Only successful donations are included. Anonymous donors are never named.', 14, finalY + 8);

  doc.save(`donations_${meta.slug}.pdf`);
}
