'use client';

import { useRef } from 'react';
import Card from '@/components/ui/Card';
import WebField from '@/components/ui/WebField';
import WebButton from '@/components/ui/WebButton';
import MasjidLogo from './MasjidLogo';
import { MAX_NAME } from '@/lib/masjid-details';

interface BasicsCardProps {
  name: string;
  organisation: string;
  logoUrl?: string | null;
  nameError?: string;
  logoError?: string;
  uploading: boolean;
  onName: (v: string) => void;
  onOrganisation: (v: string) => void;
  onLogo: (file: File) => void;
}

/** Name, organisation and logo: what shows on the app icon, splash screen and notifications. */
export default function BasicsCard({ name, organisation, logoUrl, nameError, logoError, uploading, onName, onOrganisation, onLogo }: BasicsCardProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <Card title="Basics" subtitle="Your masjid’s name and logo appear on the app icon, splash screen and every notification.">
      <div className="flex flex-wrap gap-[16px]">
        <WebField
          className="flex-1 min-w-[220px]"
          label="Masjid name"
          value={name}
          maxLength={MAX_NAME + 20}
          onChange={(e) => onName(e.target.value)}
          error={nameError}
          helper={`Shown as the app name — max ${MAX_NAME} characters`}
        />
        <WebField className="flex-1 min-w-[220px]" label="Organisation" value={organisation} maxLength={150} onChange={(e) => onOrganisation(e.target.value)} />
      </div>
      <div className="flex flex-wrap items-center gap-[16px]">
        <MasjidLogo url={logoUrl} />
        <div className="flex-1 min-w-[200px] flex flex-col gap-[4px]">
          <p className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)]">App icon &amp; logo</p>
          <p className={`font-inter text-[12px] leading-[16px] ${logoError ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-tertiary)]'}`} role={logoError ? 'alert' : undefined}>
            {logoError ?? 'Square PNG, at least 1024 × 1024. Icon changes go live with the next app update.'}
          </p>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) onLogo(file);
          }}
        />
        <WebButton variant="secondary" size="sm" isLoading={uploading} onClick={() => fileRef.current?.click()}>
          {logoUrl ? 'Replace logo' : 'Upload logo'}
        </WebButton>
      </div>
    </Card>
  );
}
