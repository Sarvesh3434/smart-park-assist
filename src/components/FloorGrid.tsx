import { useParkingStore } from '@/hooks/useParkingStore';
import { FLOOR_CONFIG } from '@/types/parking';
import { Bike, Car } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FloorGridProps {
  selectedFloor?: number;
  onFloorSelect?: (floor: number) => void;
}

export const FloorGrid = ({ selectedFloor, onFloorSelect }: FloorGridProps) => {
  const { slots, getFloorStats } = useParkingStore();

  return (
    <div className="glass-card p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Parking Overview</h3>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-success" />
            <span className="text-muted-foreground">Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-destructive" />
            <span className="text-muted-foreground">Occupied</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-warning" />
            <span className="text-muted-foreground">Pending</span>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {FLOOR_CONFIG.map((config) => {
          const stats = getFloorStats(config.floor);
          const floorSlots = slots.filter((s) => s.floor === config.floor);
          const Icon = config.vehicleType === '2-wheeler' ? Bike : Car;

          return (
            <div
              key={config.floor}
              className={cn(
                'p-4 rounded-xl border transition-all',
                selectedFloor === config.floor
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/30'
              )}
              onClick={() => onFloorSelect?.(config.floor)}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center',
                    config.vehicleType === '2-wheeler' ? 'bg-primary/20' : 'bg-warning/20'
                  )}>
                    <Icon className={cn(
                      'w-5 h-5',
                      config.vehicleType === '2-wheeler' ? 'text-primary' : 'text-warning'
                    )} />
                  </div>
                  <div>
                    <p className="font-medium">{config.name}</p>
                    <p className="text-xs text-muted-foreground">{config.vehicleType}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-success">{stats.available}</p>
                  <p className="text-xs text-muted-foreground">/ {stats.total} available</p>
                </div>
              </div>

              {/* Slot Grid */}
              <div className="grid grid-cols-10 gap-1.5">
                {floorSlots.map((slot) => (
                  <div
                    key={slot.id}
                    className={cn(
                      'aspect-square rounded-md flex items-center justify-center text-[10px] font-medium transition-all',
                      slot.status === 'available' && 'bg-success/20 text-success border border-success/30',
                      slot.status === 'occupied' && 'bg-destructive/20 text-destructive border border-destructive/30',
                      slot.status === 'pending' && 'bg-warning/20 text-warning border border-warning/30 animate-pulse'
                    )}
                    title={slot.status === 'occupied' && slot.currentSession 
                      ? `${slot.currentSession.licensePlate}` 
                      : `Slot ${slot.slotNumber}`}
                  >
                    {slot.slotNumber}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
