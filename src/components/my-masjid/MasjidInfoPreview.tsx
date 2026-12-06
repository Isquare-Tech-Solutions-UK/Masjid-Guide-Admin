import PhoneFrame from '@/components/preview/PhoneFrame';
import MasjidLogo from './MasjidLogo';
import { FACILITIES, SERVICES, type MasjidDetailsForm } from '@/lib/masjid-details';

/** The app's Masjid information screen as it will look with the form's values. */
export default function MasjidInfoPreview({ form, logoUrl }: { form: MasjidDetailsForm; logoUrl?: string | null }) {
  const services = [...SERVICES.filter((s) => form.services[s.key]).map((s) => s.label), ...form.ownServices];
  const facilities = [...FACILITIES.filter((f) => form.facilities[f.key]).map((f) => f.label), ...form.ownFacilities];
  const address = [form.address, form.town, form.postcode.toUpperCase()].filter((x) => x.trim()).join(', ');
  return (
    <PhoneFrame masjidName={form.name} push={null} noPushNote="" tab="settings">
      <div className="flex-1 overflow-y-auto px-[12px] pt-[6px] pb-[12px] flex flex-col gap-[10px]">
        <p className="font-urbanist font-bold text-[14px] leading-[20px] text-[var(--color-text-primary)]">Masjid information</p>
        <div className="flex items-center gap-[8px]">
          <MasjidLogo url={logoUrl} size={36} />
          <div className="min-w-0">
            <p className="font-urbanist font-semibold text-[12px] leading-[16px] text-[var(--color-text-primary)] truncate">{form.name || 'Masjid name'}</p>
            {form.organisation && <p className="font-inter text-[9px] leading-[12px] text-[var(--color-text-tertiary)] truncate">{form.organisation}</p>}
          </div>
        </div>
        {form.about && <p className="font-inter text-[10px] leading-[14px] text-[var(--color-text-secondary)] line-clamp-5">{form.about}</p>}
        <PreviewSection title="Contact">
          {[form.phone, form.email, form.website, address].filter((x) => x.trim()).map((x) => (
            <p key={x} className="font-inter text-[10px] leading-[14px] text-[var(--color-text-primary)] truncate">{x}</p>
          ))}
        </PreviewSection>
        <PreviewChips title="Services" items={services} />
        <PreviewChips title="Facilities" items={facilities} />
      </div>
    </PhoneFrame>
  );
}

function PreviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-[4px] p-[8px] rounded-[10px] bg-[var(--color-bg-surface)] border border-[var(--color-border-default)]">
      <p className="font-urbanist font-semibold text-[10px] leading-[14px] text-[var(--color-text-tertiary)]">{title}</p>
      {children}
    </div>
  );
}

function PreviewChips({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <PreviewSection title={title}>
      <div className="flex flex-wrap gap-[4px]">
        {items.map((i) => (
          <span key={i} className="px-[6px] py-[2px] rounded-full bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)] font-inter text-[9px] leading-[12px]">{i}</span>
        ))}
      </div>
    </PreviewSection>
  );
}
