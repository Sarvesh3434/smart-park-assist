import { Bike, Car } from 'lucide-react';
import { VehicleType } from '@/types/parking';
import { cn } from '@/lib/utils';

interface VehicleTypeSelectorProps {
  selected: VehicleType | null;
  onSelect: (type: VehicleType) => void;
}

export const VehicleTypeSelector = ({ selected, onSelect }: VehicleTypeSelectorProps) => {
  const options: { type: VehicleType; label: string; icon: typeof Bike; floors: string }[] = [
    { type: '2-wheeler', label: '2-Wheeler', icon: Bike, floors: 'Ground & 1st Floor' },
    { type: '4-wheeler', label: '4-Wheeler', icon: Car, floors: '2nd & 3rd Floor' },
  ];

  return (
    <div className="glass-card p-6 space-y-4">
      <h3 className="font-semibold">Select Vehicle Type</h3>
      <div className="grid grid-cols-2 gap-4">
        {options.map(({ type, label, icon: Icon, floors }) => (
          <button
            key={type}
            onClick={() => onSelect(type)}
            className={cn(
              'p-6 rounded-xl border-2 transition-all duration-300 text-left',
              selected === type
                ? 'border-primary bg-primary/10 shadow-lg shadow-primary/20'
                : 'border-border hover:border-primary/50 hover:bg-secondary/50'
            )}
          >
            <div className={cn(
              'w-12 h-12 rounded-lg flex items-center justify-center mb-4',
              selected === type ? 'bg-primary/20' : 'bg-secondary'
            )}>
              <Icon className={cn(
                'w-6 h-6',
                selected === type ? 'text-primary' : 'text-muted-foreground'
              )} />
            </div>
            <p className="font-semibold">{label}</p>
            <p className="text-sm text-muted-foreground mt-1">{floors}</p>
          </button>
        ))}
      </div>
    </div>
  );
};
