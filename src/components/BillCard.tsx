import { Bill, FLOOR_CONFIG, RATES } from '@/types/parking';
import { Receipt, Clock, MapPin, Car, Bike, CreditCard, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useParkingStore } from '@/hooks/useParkingStore';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface BillCardProps {
  bill: Bill;
  onClose?: () => void;
}

export const BillCard = ({ bill, onClose }: BillCardProps) => {
  const { markAsPaid } = useParkingStore();
  const { session } = bill;
  const floorConfig = FLOOR_CONFIG.find((f) => f.floor === session.floor);
  const Icon = session.vehicleType === '2-wheeler' ? Bike : Car;

  const handlePayment = () => {
    markAsPaid(session.id);
    toast.success('Payment successful! Gate will open shortly.', {
      icon: <CheckCircle2 className="w-5 h-5 text-success" />,
    });
    onClose?.();
  };

  return (
    <div className="glass-card-elevated p-6 max-w-md mx-auto animate-scale-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center',
            bill.type === 'entry' ? 'bg-success/20' : 'bg-warning/20'
          )}>
            <Receipt className={cn(
              'w-6 h-6',
              bill.type === 'entry' ? 'text-success' : 'text-warning'
            )} />
          </div>
          <div>
            <h3 className="font-bold text-lg">
              {bill.type === 'entry' ? 'Entry' : 'Exit'} Bill
            </h3>
            <p className="text-sm text-muted-foreground">
              {format(bill.generatedAt, 'MMM dd, yyyy • HH:mm')}
            </p>
          </div>
        </div>
        <span className={cn(
          'px-3 py-1 rounded-full text-xs font-medium',
          bill.type === 'entry' 
            ? 'bg-success/20 text-success' 
            : session.isPaid 
              ? 'bg-success/20 text-success'
              : 'bg-warning/20 text-warning'
        )}>
          {bill.type === 'entry' ? 'ENTRY' : session.isPaid ? 'PAID' : 'PENDING'}
        </span>
      </div>

      {/* License Plate */}
      <div className="bg-secondary/50 rounded-xl p-4 mb-6 text-center">
        <p className="text-xs text-muted-foreground mb-2">License Plate</p>
        <p className="license-plate text-2xl">{session.licensePlate}</p>
      </div>

      {/* Details */}
      <div className="space-y-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Icon className="w-4 h-4" />
            <span className="text-sm">Vehicle Type</span>
          </div>
          <span className="font-medium capitalize">{session.vehicleType}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span className="text-sm">Parking Slot</span>
          </div>
          <span className="font-medium">
            {floorConfig?.name} • Slot {session.slotNumber}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span className="text-sm">Entry Time</span>
          </div>
          <span className="font-medium">
            {format(new Date(session.entryTime), 'HH:mm:ss')}
          </span>
        </div>

        {bill.type === 'exit' && session.exitTime && (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span className="text-sm">Exit Time</span>
              </div>
              <span className="font-medium">
                {format(new Date(session.exitTime), 'HH:mm:ss')}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span className="text-sm">Duration</span>
              </div>
              <span className="font-medium">{bill.duration}</span>
            </div>

            <div className="border-t border-border pt-4">
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                <span>Rate ({session.vehicleType})</span>
                <span>₹{RATES[session.vehicleType]}/hr</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-lg">Total Amount</span>
                <span className="font-bold text-2xl text-primary">₹{bill.totalAmount}</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Actions */}
      {bill.type === 'exit' && !session.isPaid && (
        <Button 
          className="w-full h-12 text-base font-semibold"
          onClick={handlePayment}
        >
          <CreditCard className="w-5 h-5 mr-2" />
          Pay ₹{bill.totalAmount}
        </Button>
      )}

      {(bill.type === 'entry' || session.isPaid) && (
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success/20 text-success">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-sm font-medium">
              {bill.type === 'entry' ? 'Vehicle Parked Successfully' : 'Gate Opening...'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
