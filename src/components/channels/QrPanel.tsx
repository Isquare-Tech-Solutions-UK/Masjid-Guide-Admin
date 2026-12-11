'use client';

import { useEffect, useState } from 'react';
import WebButton from '@/components/ui/WebButton';
import MaskIcon from '@/components/ui/MaskIcon';
import { qrSvg } from '@/lib/qr';
import AppIcon from './AppIcon';

interface QrPanelProps {
  link: string;
  colour: string;
  logoUrl?: string | null;
  /** Greyed out, e.g. until the store links are added or while editing. */
  muted?: boolean;
  caption: string;
  onDownload?: () => void;
  downloading?: boolean;
}

/** The QR code with the app icon in the middle, a caption and Download QR code (Figma 09.04 "QR"). */
export default function QrPanel({ link, colour, logoUrl, muted, caption, onDownload, downloading }: QrPanelProps) {
  const [svg, setSvg] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    qrSvg(link).then((s) => { if (live) setSvg(s); }).catch(() => { if (live) setSvg(null); });
    return () => { live = false; };
  }, [link]);

  return (
    <div className="flex-[0_0_280px] max-w-full flex flex-col items-center gap-[12px] p-[20px] rounded-[20px] bg-[var(--color-bg-canvas)]">
      <div className={`relative p-[8px] rounded-[8px] bg-[var(--color-bg-surface)] ${muted ? 'opacity-25 grayscale' : ''}`}>
        {svg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`} alt={muted ? '' : 'QR code that opens the app in the App Store or Google Play'} width={184} height={184} />
        ) : (
          <div className="size-[184px] animate-pulse rounded-[4px] bg-[var(--color-bg-surface-subtle)]" />
        )}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="p-[3px] rounded-[14px] bg-[var(--color-bg-surface)]">
            <AppIcon colour={colour} logoUrl={logoUrl} size={40} />
          </span>
        </span>
      </div>
      <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)] text-center">{caption}</p>
      <WebButton variant="secondary" fullWidth disabled={muted || !onDownload} isLoading={downloading} onClick={onDownload}
        className="disabled:bg-[var(--color-bg-disabled)] disabled:text-[var(--color-text-disabled)] disabled:border-transparent">
        <MaskIcon src="/icons/line/document-download.svg" size={16} />
        Download QR code
      </WebButton>
    </div>
  );
}
