import { useParkingStore } from '@/hooks/useParkingStore';
import { FLOOR_CONFIG } from '@/types/parking';
import { Clock, Car, Bike, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

interface ActiveSessionsProps {
  onExitVehicle: (licensePlate: string) => void;
}

export const ActiveSessions = ({ onExitVehicle }: ActiveSessionsProps) => {
  const { sessions } = useParkingStore();
  const activeSessions = sessions.filter((s) => !s.exitTime);

  if (activeSessions.length === 0) {
    return (
      <div className="glass-card p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-secondary mx-auto mb-4 flex items-center justify-center">
          <Clock className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="font-semibold mb-2">No Active Sessions</h3>
        <p className="text-sm text-muted-foreground">
          Parked vehicles will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Active Sessions</h3>
        <span className="text-sm text-muted-foreground">
          {activeSessions.length} vehicle{activeSessions.length > 1 ? 's' : ''}
        </span>
      </div>

      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
        {activeSessions.map((session, index) => {
          const floorConfig = FLOOR_CONFIG.find((f) => f.floor === session.floor);
          const Icon = session.vehicleType === '2-wheeler' ? Bike : Car;

          return (
            <div
              key={session.id}
              className="p-4 rounded-xl bg-secondary/50 border border-border/50 animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center',
                    session.vehicleType === '2-wheeler' ? 'bg-primary/20' : 'bg-warning/20'
                  )}>
                    <Icon className={cn(
                      'w-5 h-5',
                      session.vehicleType === '2-wheeler' ? 'text-primary' : 'text-warning'
                    )} />
                  </div>
                  <div>
                    <p className="font-mono font-semibold tracking-wider">
                      {session.licensePlate}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {floorConfig?.name} • Slot {session.slotNumber}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onExitVehicle(session.licensePlate)}
                >
                  <LogOut className="w-4 h-4 mr-1" />
                  Exit
                </Button>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>
                  Parked {formatDistanceToNow(new Date(session.entryTime), { addSuffix: true })}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
