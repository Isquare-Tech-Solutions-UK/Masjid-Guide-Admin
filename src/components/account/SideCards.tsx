import Card from '@/components/ui/Card';
import WebButton, { WebLinkButton } from '@/components/ui/WebButton';

const HELP_CENTRE = 'https://masjidguide.com/help';

/** Handing over to someone else? (Figma 11.03) */
export function HandoverCard() {
  return (
    <Card
      title="Handing over to someone else?"
      subtitle="An owner invites the new person in Admin logins and makes them an owner, then they can remove you. Or ask our support team to move your login after checking with your committee. Nothing is lost."
    >
      <div>
        <WebLinkButton href={HELP_CENTRE} external variant="secondary" size="sm">Contact support</WebLinkButton>
      </div>
    </Card>
  );
}

/** Sign out (Figma 11.03): this computer only. */
export function SignOutCard({ since, onSignOut }: { since: Date | null; onSignOut: () => void }) {
  const line = since
    ? `Signed in on this computer since ${since.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.`
    : 'You’re signed in on this computer.';
  return (
    <Card title="Sign out">
      <p className="font-inter text-[13px] leading-[18px] text-[var(--color-text-secondary)]">{line}</p>
      <div>
        <WebButton variant="danger" onClick={onSignOut}>Sign out</WebButton>
      </div>
    </Card>
  );
}
