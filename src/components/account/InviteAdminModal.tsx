'use client';

import { useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebField from '@/components/ui/WebField';
import WebButton from '@/components/ui/WebButton';

export interface InviteErrors {
  fullName?: string;
  email?: string;
  form?: string;
}

interface InviteAdminModalProps {
  isOpen: boolean;
  masjidName: string;
  onClose: () => void;
  /** Sends the invite; resolves with errors when it was refused. */
  onInvite: (fullName: string, email: string) => Promise<InviteErrors | void>;
}

/** Invite an admin (Figma 11.05): name and email; they choose their own password from the email. */
export default function InviteAdminModal({ isOpen, masjidName, onClose, onInvite }: InviteAdminModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<InviteErrors>({});
  const [sending, setSending] = useState(false);

  const close = () => {
    setName('');
    setEmail('');
    setErrors({});
    onClose();
  };

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const found: InviteErrors = {};
    if (!name.trim()) found.fullName = 'Enter their name';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = 'Enter a valid email';
    if (found.fullName || found.email) return setErrors(found);
    setSending(true);
    try {
      const refused = await onInvite(name.trim(), email.trim());
      if (refused) setErrors(refused);
      else close();
    } finally {
      setSending(false);
    }
  };

  return (
    <WebModal
      isOpen={isOpen}
      onClose={close}
      size="sm"
      title="Invite an admin"
      subtitle={`They’ll be able to manage everything for ${masjidName}, the same as you.`}
      footerNote="The link in the email works for 7 days."
      actions={
        <>
          <WebButton variant="ghost" onClick={close}>Cancel</WebButton>
          <WebButton onClick={() => submit()} isLoading={sending}>Send invite</WebButton>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-[16px]">
        <WebField label="Their name" value={name} onChange={(e) => { setName(e.target.value); setErrors((er) => ({ ...er, fullName: undefined })); }} error={errors.fullName} maxLength={100} autoFocus />
        <WebField
          label="Their email"
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setErrors((er) => ({ ...er, email: undefined, form: undefined })); }}
          error={errors.email}
          helper="We’ll email them a link to choose their own password."
        />
        {errors.form && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{errors.form}</p>}
        <button type="submit" hidden />
      </form>
    </WebModal>
  );
}
