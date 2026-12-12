import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import HelpContent from '@/components/help/HelpContent';

/** Help as a page, for a shared link; the top bar's Help opens the same content in a drawer. */
export default function HelpPage() {
  return (
    <div className="flex flex-col gap-[24px] max-w-[760px]">
      <PageHeader eyebrow="Home  /  Help" title="Help" subtitle="Quick answers for running your masjid’s app, website and TV." />
      <Card>
        <HelpContent />
      </Card>
    </div>
  );
}
