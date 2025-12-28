import { useEffect, useState } from 'react';
import { Header } from '@/components/Header';
import { StatsOverview } from '@/components/StatsOverview';
import { LicensePlateScanner } from '@/components/LicensePlateScanner';
import { VehicleTypeSelector } from '@/components/VehicleTypeSelector';
import { FloorGrid } from '@/components/FloorGrid';
import { BillCard } from '@/components/BillCard';
import { ActiveSessions } from '@/components/ActiveSessions';
import { EntryExitToggle } from '@/components/EntryExitToggle';
import { useParkingStore } from '@/hooks/useParkingStore';
import { VehicleType, Bill } from '@/types/parking';
import { toast } from 'sonner';
import { Dialog, DialogContent } from '@/components/ui/dialog';

const Index = () => {
  const { initializeSlots, createSession, endSession, getActiveSession } = useParkingStore();
  const [mode, setMode] = useState<'entry' | 'exit'>('entry');
  const [detectedPlate, setDetectedPlate] = useState<string | null>(null);
  const [selectedVehicleType, setSelectedVehicleType] = useState<VehicleType | null>(null);
  const [currentBill, setCurrentBill] = useState<Bill | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    initializeSlots();
  }, [initializeSlots]);

  const handlePlateDetected = (plate: string) => {
    setDetectedPlate(plate);

    if (mode === 'exit') {
      const activeSession = getActiveSession(plate);
      if (activeSession) {
        processExit(plate);
      } else {
        toast.error(`No active session found for ${plate}`);
        setDetectedPlate(null);
      }
    }
  };

  const handleVehicleTypeSelect = (type: VehicleType) => {
    setSelectedVehicleType(type);
    if (detectedPlate && mode === 'entry') {
      processEntry(detectedPlate, type);
    }
  };

  const processEntry = (plate: string, vehicleType: VehicleType) => {
    setIsProcessing(true);
    
    // Check if vehicle already has an active session
    const existingSession = getActiveSession(plate);
    if (existingSession) {
      toast.error(`Vehicle ${plate} is already parked!`);
      resetState();
      return;
    }

    const result = createSession(plate, vehicleType);
    
    if (result) {
      setCurrentBill(result.bill);
      toast.success(`Welcome! Slot assigned: Floor ${result.session.floor}, Slot ${result.session.slotNumber}`);
    } else {
      toast.error(`No available slots for ${vehicleType}`);
    }
    
    setIsProcessing(false);
  };

  const processExit = (plate: string) => {
    setIsProcessing(true);
    
    const result = endSession(plate);
    
    if (result) {
      setCurrentBill(result.bill);
    } else {
      toast.error('Failed to process exit');
    }
    
    setIsProcessing(false);
  };

  const handleExitVehicle = (plate: string) => {
    setMode('exit');
    handlePlateDetected(plate);
  };

  const resetState = () => {
    setDetectedPlate(null);
    setSelectedVehicleType(null);
    setCurrentBill(null);
    setIsProcessing(false);
  };

  const handleCloseBill = () => {
    resetState();
  };

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header />
        
        <StatsOverview />

        <div className="flex justify-center">
          <EntryExitToggle mode={mode} onModeChange={(m) => { setMode(m); resetState(); }} />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Scanner & Vehicle Type */}
          <div className="lg:col-span-1 space-y-6">
            <LicensePlateScanner 
              onPlateDetected={handlePlateDetected}
              isProcessing={isProcessing}
            />
            
            {mode === 'entry' && detectedPlate && (
              <div className="animate-fade-in">
                <VehicleTypeSelector
                  selected={selectedVehicleType}
                  onSelect={handleVehicleTypeSelect}
                />
              </div>
            )}

            <ActiveSessions onExitVehicle={handleExitVehicle} />
          </div>

          {/* Right Column - Floor Grid */}
          <div className="lg:col-span-2">
            <FloorGrid />
          </div>
        </div>

        {/* Bill Dialog */}
        <Dialog open={!!currentBill} onOpenChange={() => handleCloseBill()}>
          <DialogContent className="bg-transparent border-0 shadow-none max-w-md">
            {currentBill && (
              <BillCard bill={currentBill} onClose={handleCloseBill} />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Index;
