import type { ReactNode } from 'react';
import MaskIcon from '@/components/ui/MaskIcon';
import { FACILITIES, SERVICES, type MasjidDetailsForm } from '@/lib/masjid-details';
import MasjidClock from '@/components/preview/MasjidClock';

/** Icons for each service and facility (Figma MG App 06.05). Ones the masjid adds itself get the mosque. */
const ICON: Record<string, string> = {
  marriageService: '/icons/islamic/dua.svg',
  hallRental: '/icons/line/buildings.svg',
  iftarProgram: '/icons/islamic/ramadan.svg',
  counseling: '/icons/line/people.svg',
  newMuslimSupport: '/icons/islamic/muslim.svg',
  funeralService: '/icons/islamic/reminder.svg',
  hifzClasses: '/icons/line/book.svg',
  parking: '/icons/line/car.svg',
  wuduFacilities: '/icons/islamic/wudu.svg',
  womensArea: '/icons/islamic/hijab.svg',
  shoeRacks: '/icons/islamic/salah-2.svg',
  washroom: '/icons/line/buildings.svg',
  stepFreeAccess: '/icons/line/heart.svg',
  library: '/icons/line/book.svg',
};
const OWN_ICON = '/icons/islamic/mosque-01.svg';

// The app screen is drawn at its real 390 × 844 size, then scaled into the phone.
const SCREEN_W = 390;
const SCREEN_H = 844;
const FRAME_W = 274;
const SCALE = FRAME_W / SCREEN_W;

/** The member app's Masjid information screen (Figma MG App 06.05) with the form's values, in a phone. */
export default function MasjidInfoPreview({ form }: { form: MasjidDetailsForm; logoUrl?: string | null }) {
  const services = [
    ...SERVICES.filter((s) => form.services[s.key]).map((s) => ({ label: s.label, icon: ICON[s.key] ?? OWN_ICON })),
    ...form.ownServices.map((label) => ({ label, icon: OWN_ICON })),
  ];
  const facilities = [
    ...FACILITIES.filter((f) => form.facilities[f.key]).map((f) => ({ label: f.label, icon: ICON[f.key] ?? OWN_ICON })),
    ...form.ownFacilities.map((label) => ({ label, icon: OWN_ICON })),
  ];
  const street = [form.address, form.town].filter((x) => x.trim()).join(', ');
  const contact = [
    street && { icon: '/icons/line/location.svg', text: street, hint: 'Get directions' },
    form.phone.trim() && { icon: '/icons/line/call.svg', text: form.phone, hint: 'Call the masjid office' },
    form.email.trim() && { icon: '/icons/line/sms.svg', text: form.email, hint: 'Email us' },
    form.website.trim() && { icon: '/icons/access/global.svg', text: form.website, hint: 'Visit our website' },
  ].filter(Boolean) as { icon: string; text: string; hint: string }[];

  return (
    <div className="mx-auto w-full max-w-[290px] rounded-[44px] bg-[#0d0d12] p-[8px] shadow-[0px_8px_24px_rgba(13,13,18,0.18)]" aria-label="Phone preview">
      <div className="relative rounded-[36px] bg-[var(--color-bg-canvas)] overflow-hidden" style={{ width: FRAME_W, height: SCREEN_H * SCALE, maxWidth: '100%' }}>
        <div className="absolute left-0 top-0 origin-top-left flex flex-col bg-[var(--color-bg-canvas)]" style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${SCALE})` }}>
          {/* Status bar */}
          <div className="relative h-[54px] shrink-0 flex items-center pl-[32px] pr-[24px]">
            <MasjidClock className="flex-1 font-inter font-semibold text-[17px] leading-[20px] text-[var(--color-text-primary)]" />
            <span className="absolute left-1/2 top-[11px] -translate-x-1/2 w-[124px] h-[36px] rounded-full bg-[#0d0d12]" aria-hidden="true" />
          </div>
          {/* Nav bar */}
          <div className="h-[56px] shrink-0 flex items-center gap-[8px] px-[16px] py-[6px]">
            <span className="size-[44px] rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] flex items-center justify-center text-[var(--color-text-primary)]">
              <MaskIcon src="/icons/ui/chevron-left.svg" size={24} />
            </span>
            <p className="flex-1 text-center font-urbanist font-semibold text-[18px] leading-[24px] text-[var(--color-text-primary)]">Masjid information</p>
            <span className="size-[44px]" aria-hidden="true" />
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide flex flex-col [&>*]:shrink-0 gap-[24px] px-[20px] pt-[4px] pb-[40px]">
            {/* Map */}
            <div className="relative shrink-0 h-[160px] rounded-[20px] bg-[var(--color-bg-brand-subtle)] overflow-hidden flex flex-col items-center justify-center gap-[8px]" aria-hidden="true">
              {[40, 160, 280].map((x) => (
                <span key={x} className="absolute top-[-50px] w-[14px] h-[260px] bg-white/80 -rotate-[18deg]" style={{ left: x + 40 }} />
              ))}
              {[52, 96, 140].map((y) => (
                <span key={y} className="absolute left-[-20px] w-[420px] h-[10px] bg-white/80 rotate-12" style={{ top: y + 40 }} />
              ))}
              <span className="relative p-[10px] rounded-full bg-[var(--color-bg-brand)] text-white shadow-[0_8px_20px_-4px_rgba(14,79,85,0.32)]">
                <MaskIcon src="/icons/islamic/mosque-01.svg" size={22} />
              </span>
              <span className="relative h-[36px] px-[16px] rounded-full bg-[var(--color-bg-surface)] flex items-center font-urbanist font-semibold text-[12px] leading-[16px] text-[var(--color-text-brand)]">
                Get directions
              </span>
            </div>

            {/* Identity */}
            <div className="flex flex-col gap-[4px]">
              <p className="font-urbanist font-bold text-[28px] leading-[34px] tracking-[-0.5px] text-[var(--color-text-primary)] break-words">{form.name || 'Masjid name'}</p>
              {form.organisation.trim() && (
                <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)]">Run by {form.organisation}</p>
              )}
            </div>

            {contact.length > 0 && (
              <div className="rounded-[16px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] overflow-hidden">
                {contact.map((c, i) => (
                  <div key={c.hint} className="relative flex items-center gap-[12px] min-h-[64px] px-[16px] py-[12px]">
                    <span className="size-[36px] shrink-0 rounded-[8px] bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)] flex items-center justify-center">
                      <MaskIcon src={c.icon} size={20} />
                    </span>
                    <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                      <p className="font-inter font-medium text-[16px] leading-[24px] text-[var(--color-text-primary)] break-words">{c.text}</p>
                      <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)]">{c.hint}</p>
                    </div>
                    <MaskIcon src="/icons/ui/chevron-right.svg" size={20} className="shrink-0 text-[var(--color-text-tertiary)]" />
                    {i < contact.length - 1 && <span className="absolute bottom-0 left-[68px] right-0 h-px bg-[var(--color-border-default)]" />}
                  </div>
                ))}
              </div>
            )}

            {form.about.trim() && (
              <Section title="About us">
                <p className="font-inter text-[14px] leading-[20px] text-[var(--color-text-secondary)] line-clamp-4 break-words">{form.about}</p>
                <p className="font-urbanist font-semibold text-[14px] leading-[18px] text-[var(--color-text-brand)]">Read more</p>
              </Section>
            )}

            <Tiles title="Services" items={services} />
            <Tiles title="Facilities" items={facilities} />

            {(form.mainHall.trim() || form.sistersHall.trim()) && (
              <Section title="Capacity" gap={12}>
                <div className="flex gap-[8px]">
                  {[
                    { n: form.mainHall, label: 'Main hall' },
                    { n: form.sistersHall, label: 'Sisters’ hall' },
                  ].filter((c) => c.n.trim() && c.n.trim() !== '0').map((c) => (
                    <div key={c.label} className="flex-1 min-w-0 flex flex-col gap-[2px] px-[16px] py-[14px] rounded-[12px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
                      <p className="font-urbanist font-bold text-[22px] leading-[28px] tracking-[-0.25px] text-[var(--color-text-primary)]">{c.n}</p>
                      <p className="font-inter text-[12px] leading-[16px] text-[var(--color-text-secondary)]">{c.label}</p>
                    </div>
                  ))}
                </div>
              </Section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, gap = 8, children }: { title: string; gap?: number; children: ReactNode }) {
  return (
    <div className="flex flex-col" style={{ gap }}>
      <p className="font-urbanist font-semibold text-[18px] leading-[24px] text-[var(--color-text-primary)]">{title}</p>
      {children}
    </div>
  );
}

function Tiles({ title, items }: { title: string; items: { label: string; icon: string }[] }) {
  if (items.length === 0) return null;
  return (
    <Section title={title} gap={12}>
      <div className="flex flex-wrap gap-[8px]">
        {items.map((s) => (
          <div key={s.label} className="w-[111px] flex flex-col items-center gap-[6px] px-[8px] py-[12px] rounded-[12px] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]">
            <span className="p-[8px] rounded-full bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]">
              <MaskIcon src={s.icon} size={20} />
            </span>
            <p className="font-inter font-medium text-[12px] leading-[16px] text-[var(--color-text-primary)] text-center break-words w-full">{s.label}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
