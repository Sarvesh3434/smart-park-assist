import { create } from 'zustand';
import { ParkingSlot, ParkingSession, Bill, VehicleType, FLOOR_CONFIG, RATES } from '@/types/parking';

interface ParkingStore {
  slots: ParkingSlot[];
  sessions: ParkingSession[];
  bills: Bill[];
  initializeSlots: () => void;
  findAvailableSlot: (vehicleType: VehicleType) => ParkingSlot | null;
  createSession: (licensePlate: string, vehicleType: VehicleType) => { session: ParkingSession; bill: Bill } | null;
  endSession: (licensePlate: string) => { session: ParkingSession; bill: Bill } | null;
  markAsPaid: (sessionId: string) => void;
  getActiveSession: (licensePlate: string) => ParkingSession | null;
  getFloorStats: (floor: number) => { available: number; occupied: number; total: number };
}

const generateId = () => Math.random().toString(36).substr(2, 9);

const calculateAmount = (entryTime: Date, exitTime: Date, vehicleType: VehicleType): number => {
  const hours = Math.ceil((exitTime.getTime() - entryTime.getTime()) / (1000 * 60 * 60));
  return Math.max(hours, 1) * RATES[vehicleType];
};

const formatDuration = (entryTime: Date, exitTime: Date): string => {
  const diff = exitTime.getTime() - entryTime.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
};

export const useParkingStore = create<ParkingStore>((set, get) => ({
  slots: [],
  sessions: [],
  bills: [],

  initializeSlots: () => {
    const slots: ParkingSlot[] = [];
    FLOOR_CONFIG.forEach((config) => {
      for (let i = 1; i <= config.totalSlots; i++) {
        slots.push({
          id: `${config.floor}-${i}`,
          floor: config.floor,
          slotNumber: i,
          status: 'available',
          vehicleType: config.vehicleType,
        });
      }
    });
    set({ slots });
  },

  findAvailableSlot: (vehicleType: VehicleType) => {
    const { slots } = get();
    return slots.find(
      (slot) => slot.vehicleType === vehicleType && slot.status === 'available'
    ) || null;
  },

  createSession: (licensePlate: string, vehicleType: VehicleType) => {
    const { slots, sessions, bills } = get();
    const availableSlot = get().findAvailableSlot(vehicleType);
    
    if (!availableSlot) return null;

    const session: ParkingSession = {
      id: generateId(),
      licensePlate: licensePlate.toUpperCase(),
      vehicleType,
      slotId: availableSlot.id,
      floor: availableSlot.floor,
      slotNumber: availableSlot.slotNumber,
      entryTime: new Date(),
      isPaid: false,
    };

    const bill: Bill = {
      id: generateId(),
      type: 'entry',
      session,
      generatedAt: new Date(),
    };

    const updatedSlots = slots.map((slot) =>
      slot.id === availableSlot.id
        ? { ...slot, status: 'occupied' as const, currentSession: session }
        : slot
    );

    set({
      slots: updatedSlots,
      sessions: [...sessions, session],
      bills: [...bills, bill],
    });

    return { session, bill };
  },

  endSession: (licensePlate: string) => {
    const { slots, sessions, bills } = get();
    const session = sessions.find(
      (s) => s.licensePlate === licensePlate.toUpperCase() && !s.exitTime
    );

    if (!session) return null;

    const exitTime = new Date();
    const amount = calculateAmount(session.entryTime, exitTime, session.vehicleType);
    const duration = formatDuration(session.entryTime, exitTime);

    const updatedSession: ParkingSession = {
      ...session,
      exitTime,
      amount,
    };

    const bill: Bill = {
      id: generateId(),
      type: 'exit',
      session: updatedSession,
      generatedAt: new Date(),
      totalAmount: amount,
      duration,
    };

    const updatedSlots = slots.map((slot) =>
      slot.id === session.slotId
        ? { ...slot, status: 'pending' as const, currentSession: updatedSession }
        : slot
    );

    const updatedSessions = sessions.map((s) =>
      s.id === session.id ? updatedSession : s
    );

    set({
      slots: updatedSlots,
      sessions: updatedSessions,
      bills: [...bills, bill],
    });

    return { session: updatedSession, bill };
  },

  markAsPaid: (sessionId: string) => {
    const { slots, sessions } = get();
    const session = sessions.find((s) => s.id === sessionId);
    
    if (!session) return;

    const updatedSlots = slots.map((slot) =>
      slot.id === session.slotId
        ? { ...slot, status: 'available' as const, currentSession: undefined }
        : slot
    );

    const updatedSessions = sessions.map((s) =>
      s.id === sessionId ? { ...s, isPaid: true } : s
    );

    set({
      slots: updatedSlots,
      sessions: updatedSessions,
    });
  },

  getActiveSession: (licensePlate: string) => {
    const { sessions } = get();
    return sessions.find(
      (s) => s.licensePlate === licensePlate.toUpperCase() && !s.exitTime
    ) || null;
  },

  getFloorStats: (floor: number) => {
    const { slots } = get();
    const floorSlots = slots.filter((s) => s.floor === floor);
    return {
      available: floorSlots.filter((s) => s.status === 'available').length,
      occupied: floorSlots.filter((s) => s.status !== 'available').length,
      total: floorSlots.length,
    };
  },
}));
