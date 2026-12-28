import Card from '@/components/ui/Card';
import WebField from '@/components/ui/WebField';
import type { FormErrors, MasjidDetailsForm } from '@/lib/masjid-details';
import { phoneInput, postcodeInput } from '@/lib/uk-formats';

type ContactKey = 'phone' | 'email' | 'website' | 'address' | 'town' | 'postcode';

interface ContactCardProps {
  form: Pick<MasjidDetailsForm, ContactKey>;
  errors: FormErrors;
  onChange: (key: ContactKey, value: string) => void;
}

const field = 'flex-1 min-w-[180px]';

/** Phone, email, website and address. */
export default function ContactCard({ form, errors, onChange }: ContactCardProps) {
  return (
    <Card title="Contact & location">
      <div className="flex flex-wrap items-start gap-[16px]">
        <WebField className={field} label="Phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} maxLength={20} error={errors.phone} onChange={(e) => onChange('phone', phoneInput(e.target.value))} />
        <WebField className={field} label="Email" type="email" autoComplete="email" value={form.email} maxLength={120} error={errors.email} onChange={(e) => onChange('email', e.target.value)} />
        <WebField className={field} label="Website" value={form.website} maxLength={200} error={errors.website} onChange={(e) => onChange('website', e.target.value)} />
      </div>
      <div className="flex flex-wrap items-start gap-[16px]">
        <WebField className={field} label="Address" autoComplete="address-line1" value={form.address} maxLength={150} onChange={(e) => onChange('address', e.target.value)} />
        <WebField className={field} label="Town" autoComplete="address-level2" value={form.town} maxLength={80} onChange={(e) => onChange('town', e.target.value)} />
        <WebField
          className={field}
          label="Postcode"
          autoComplete="postal-code"
          value={form.postcode}
          maxLength={8}
          error={errors.postcode}
          helper="Used for directions and the Qibla"
          onChange={(e) => onChange('postcode', postcodeInput(e.target.value))}
        />
      </div>
    </Card>
  );
}
