'use client';

import { useId, useState } from 'react';
import WebModal from '@/components/ui/WebModal';
import WebButton from '@/components/ui/WebButton';
import WebField from '@/components/ui/WebField';
import MaskIcon from '@/components/ui/MaskIcon';
import { updateShareSettings } from '@/lib/api/channels';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';
import { hasStoreLinks, shortLink } from '@/lib/channels';
import { downloadBlob, qrPng } from '@/lib/qr';
import type { ChannelsApp, ChannelsOverview } from '@/types/channels';
import QrPanel from './QrPanel';
import LinkRow from './LinkRow';

interface ShareAppModalProps {
  app: ChannelsApp;
  logoUrl?: string | null;
  onClose: () => void;
  onSaved: (next: ChannelsOverview) => void;
}

const MESSAGE_MAX = 500;

function MessageField({ label, value, onChange, helper, error, disabled }: {
  label: string; value: string; onChange: (v: string) => void; helper: string; error?: string; disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-[6px] w-full">
      <label htmlFor={id} className="font-inter font-medium text-[13px] leading-[18px] text-[var(--color-text-primary)]">{label}</label>
      <textarea
        id={id}
        rows={3}
        value={value}
        maxLength={MESSAGE_MAX}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        className={`w-full min-h-[96px] px-[12px] py-[10px] rounded-[8px] bg-[var(--color-bg-surface)] font-inter text-[14px] leading-[20px] text-[var(--color-text-primary)] outline-none resize-y focus:border-[1.5px] ${error ? 'border border-[var(--color-border-danger)]' : 'border border-[var(--color-border-default)] focus:border-[var(--color-border-brand)]'}`}
      />
      <p className={`font-inter text-[12px] leading-[16px] ${error ? 'text-[var(--color-text-danger)]' : 'text-[var(--color-text-tertiary)]'}`}>{error ?? helper}</p>
    </div>
  );
}

/**
 * Share your app (Figma 09.04, 09.05, 09.24): the QR code, both store links and
 * a ready-to-send message; Edit changes the saved links and default message.
 */
export default function ShareAppModal({ app, logoUrl, onClose, onSaved }: ShareAppModalProps) {
  const linked = hasStoreLinks(app);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState(app.shareMessage);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [notice, setNotice] = useState<string>();

  const [apple, setApple] = useState(app.appStoreUrl ?? '');
  const [google, setGoogle] = useState(app.playStoreUrl ?? '');
  const [defaultMessage, setDefaultMessage] = useState(app.shareMessage);
  const [errors, setErrors] = useState<{ appStoreUrl?: string; playStoreUrl?: string; shareMessage?: string; form?: string }>({});
  const [saving, setSaving] = useState(false);

  const startEditing = () => {
    setApple(app.appStoreUrl ?? '');
    setGoogle(app.playStoreUrl ?? '');
    setDefaultMessage(app.shareMessage);
    setErrors({});
    setEditing(true);
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotice('Your browser didn’t let us copy. Select the message and copy it yourself.');
    }
  };

  const download = async () => {
    setDownloading(true);
    setNotice(undefined);
    try {
      downloadBlob(await qrPng(app.shareLink, app.brandColour), `${app.name.replace(/[^\w]+/g, '-').toLowerCase()}-app-qr.png`);
    } catch {
      setNotice('The QR code couldn’t be made. Try again.');
    } finally {
      setDownloading(false);
    }
  };

  const save = async () => {
    setSaving(true);
    setErrors({});
    try {
      const next = await updateShareSettings({ appStoreUrl: apple.trim() || null, playStoreUrl: google.trim() || null, shareMessage: defaultMessage.trim() || null });
      onSaved(next);
      setMessage(next.app.shareMessage);
      setEditing(false);
    } catch (err) {
      const fields = { appStoreUrl: fieldError(err, 'appStoreUrl'), playStoreUrl: fieldError(err, 'playStoreUrl'), shareMessage: fieldError(err, 'shareMessage') };
      setErrors(fields.appStoreUrl || fields.playStoreUrl || fields.shareMessage
        ? fields
        : { form: withRequestRef(messageOf(err, 'Your changes couldn’t be saved. Try again.'), err) });
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <WebModal
        isOpen
        onClose={() => setEditing(false)}
        size="wide"
        title="Edit share details"
        subtitle="Paste your app’s store links and set the default message. Everyone on your team sees the saved version."
        footerNote="Changes apply to the QR code and the message straight away."
        actions={
          <>
            <WebButton variant="ghost" onClick={() => setEditing(false)}>Cancel</WebButton>
            <WebButton onClick={save} isLoading={saving}>Save changes</WebButton>
          </>
        }
      >
        <div className="flex flex-wrap items-start gap-[24px]">
          <QrPanel link={app.shareLink} colour={app.brandColour} logoUrl={logoUrl} muted={!linked} caption="The QR code updates when you save" />
          <div className="flex-[1_1_320px] min-w-0 flex flex-col gap-[16px]">
            <WebField label="App Store (iPhone)" value={apple} onChange={(e) => setApple(e.target.value)} placeholder="https://apps.apple.com/…"
              helper="Paste the link from your app’s App Store page." error={errors.appStoreUrl} inputMode="url" maxLength={300} />
            <WebField label="Google Play (Android)" value={google} onChange={(e) => setGoogle(e.target.value)} placeholder="https://play.google.com/…"
              helper="Paste the link from your app’s Google Play page." error={errors.playStoreUrl} inputMode="url" maxLength={300} />
            <MessageField label="Default message" value={defaultMessage} onChange={setDefaultMessage}
              helper="Saved for everyone. Admins can still change it before sending." error={errors.shareMessage} />
            {errors.form && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{errors.form}</p>}
          </div>
        </div>
      </WebModal>
    );
  }

  return (
    <WebModal
      isOpen
      onClose={onClose}
      size="wide"
      title="Share your app"
      subtitle={linked
        ? `Help your community download “${app.name}”. Put the QR code on the notice board and copy the links or message into your groups.`
        : 'Add your App Store and Google Play links first — then you get a QR code and a ready-to-send message.'}
      headerAction={linked ? (
        <WebButton variant="secondary" size="sm" onClick={startEditing}>
          <MaskIcon src="/icons/ui/edit.svg" size={16} />
          Edit
        </WebButton>
      ) : (
        <WebButton size="sm" onClick={startEditing}>
          <MaskIcon src="/icons/ui/plus.svg" size={16} />
          Add store links
        </WebButton>
      )}
      footerNote="Works on iPhone and Android."
      actions={
        <>
          <WebButton variant="ghost" onClick={onClose}>Close</WebButton>
          <WebButton onClick={onClose}>Done</WebButton>
        </>
      }
    >
      <div className="flex flex-wrap items-start gap-[24px]">
        <QrPanel
          link={app.shareLink}
          colour={app.brandColour}
          logoUrl={logoUrl}
          muted={!linked}
          caption={linked ? 'Scan with a phone camera' : 'Add your store links to get a QR code'}
          onDownload={download}
          downloading={downloading}
        />
        <div className="flex-[1_1_320px] min-w-0 flex flex-col gap-[16px]">
          <LinkRow label="App Store (iPhone)" url={app.appStoreUrl} shown={shortLink(app.appStoreUrl)} />
          <LinkRow label="Google Play (Android)" url={app.playStoreUrl} shown={shortLink(app.playStoreUrl)} />
          <MessageField label="Ready-to-send message" value={message} onChange={setMessage} helper="You can edit this before sending" />
          <div>
            <WebButton onClick={copyMessage} disabled={!linked || !message.trim()} aria-live="polite">
              <MaskIcon src="/icons/channels/copy.svg" size={16} />
              {copied ? 'Copied' : 'Copy message'}
            </WebButton>
          </div>
          {notice && <p role="alert" className="font-inter text-[13px] leading-[18px] text-[var(--color-text-danger)]">{notice}</p>}
        </div>
      </div>
    </WebModal>
  );
}
