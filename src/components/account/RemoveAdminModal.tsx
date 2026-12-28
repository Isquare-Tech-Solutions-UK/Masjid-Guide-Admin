'use client';

import { useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import type { AccountAdmin } from '@/types/account';

interface RemoveAdminModalProps {
  admin: AccountAdmin | null;
  masjidName: string;
  onClose: () => void;
  onConfirm: (admin: AccountAdmin) => Promise<void>;
}

/** Remove an admin (Figma 11.10): they're signed out straight away. Invites are cancelled without asking. */
export default function RemoveAdminModal({ admin, masjidName, onClose, onConfirm }: RemoveAdminModalProps) {
  const [removing, setRemoving] = useState(false);
  const confirm = async () => {
    if (!admin) return;
    setRemoving(true);
    try {
      await onConfirm(admin);
    } finally {
      setRemoving(false);
    }
  };
  return (
    <WebModal
      isOpen={admin !== null}
      onClose={onClose}
      size="sm"
      title={admin ? `Remove ${admin.fullName}?` : 'Remove admin?'}
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Keep them</WebButton>
          <WebButton variant="danger" onClick={confirm} isLoading={removing}>Remove</WebButton>
        </>
      }
    >
      <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">
        They’ll be signed out straight away and won’t be able to manage {masjidName} any more. Everything they made stays. You can invite them again later.
      </p>
    </WebModal>
  );
}
