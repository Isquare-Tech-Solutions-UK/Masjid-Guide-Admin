'use client';

import { useState } from 'react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { pairTvApi } from '@/lib/api/tv';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';

/** Pair a masjid TV: the TV shows a code, the admin enters it here. */
export default function TvPage() {
  const { masjid } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [paired, setPaired] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleaned.length !== 6) {
      setError('Enter the 6 characters shown on the TV');
      return;
    }
    setIsLoading(true);
    setError(undefined);
    setPaired(undefined);
    try {
      const response = await pairTvApi(cleaned);
      setPaired(response.data.name);
      setCode('');
    } catch (err) {
      setError(fieldError(err, 'code') ?? withRequestRef(messageOf(err, 'Could not pair the TV. Please try again.'), err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-[60px] py-[32px]">
      <div className="max-w-[560px] bg-white rounded-[16px] border border-[var(--border-01)] p-[32px] flex flex-col gap-[20px]">
        <div className="flex flex-col gap-[8px]">
          <h1 className="font-inter font-semibold text-[24px] text-[var(--grey-800)]">Pair a TV</h1>
          <p className="font-inter text-[16px] text-[var(--grey-100)] leading-relaxed">
            Open the Masjid Guide TV app on the screen you want to set up. It shows a 6-character code. Enter it here
            and the TV will start showing {masjid?.name ?? 'your masjid'}&apos;s prayer times and notices.
          </p>
        </div>

        {paired && (
          <div className="p-4 rounded-[12px] bg-green-50 border border-green-200">
            <p className="font-inter text-[14px] text-[var(--brand)]">
              Paired. The TV will switch to {paired} in a few seconds.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-[16px]">
          <Input
            label="Code on the TV"
            placeholder="K7Q 4MZ"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setError(undefined);
            }}
            error={error}
            autoComplete="off"
            maxLength={9}
            className="tracking-[0.2em] uppercase"
          />
          <div>
            <Button type="submit" variant="primary" size="md" isLoading={isLoading}>
              Pair TV
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
