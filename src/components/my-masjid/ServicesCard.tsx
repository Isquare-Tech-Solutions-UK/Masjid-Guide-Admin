import Card from '@/components/ui/Card';
import WebField from '@/components/ui/WebField';
import ChoiceChips from './ChoiceChips';
import { FACILITIES, SERVICES, type FormErrors, type MasjidDetailsForm } from '@/lib/masjid-details';

interface ServicesCardProps {
  form: MasjidDetailsForm;
  errors: FormErrors;
  onToggleService: (key: string) => void;
  onToggleFacility: (key: string) => void;
  onAddService: (name: string) => string | undefined;
  onAddFacility: (name: string) => string | undefined;
  onRemoveService: (name: string) => void;
  onRemoveFacility: (name: string) => void;
  onCapacity: (key: 'mainHall' | 'sistersHall', value: string) => void;
}

/** Services and facilities the masjid offers, and how many people each hall holds. */
export default function ServicesCard(p: ServicesCardProps) {
  return (
    <Card title="Services & facilities" subtitle="Tick what you offer. People can filter and ask about these.">
      <ChoiceChips
        label="Services"
        choices={SERVICES}
        selected={p.form.services}
        onToggle={p.onToggleService}
        own={p.form.ownServices}
        onAdd={p.onAddService}
        onRemove={p.onRemoveService}
      />
      <ChoiceChips
        label="Facilities"
        choices={FACILITIES}
        selected={p.form.facilities}
        onToggle={p.onToggleFacility}
        own={p.form.ownFacilities}
        onAdd={p.onAddFacility}
        onRemove={p.onRemoveFacility}
      />
      <div className="flex flex-wrap items-start gap-[16px]">
        <WebField
          className="flex-1 min-w-[200px]"
          label="Capacity · main hall"
          inputMode="numeric"
          value={p.form.mainHall}
          error={p.errors.mainHall}
          onChange={(e) => p.onCapacity('mainHall', e.target.value)}
        />
        <WebField
          className="flex-1 min-w-[200px]"
          label="Capacity · sisters’ hall"
          inputMode="numeric"
          value={p.form.sistersHall}
          error={p.errors.sistersHall}
          helper="Set to 0 if there is no sisters’ space"
          onChange={(e) => p.onCapacity('sistersHall', e.target.value)}
        />
      </div>
    </Card>
  );
}
