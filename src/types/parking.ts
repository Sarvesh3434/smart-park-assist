export type VehicleType = '2-wheeler' | '4-wheeler';

export type SlotStatus = 'available' | 'occupied' | 'pending';

export interface ParkingSlot {
  id: string;
  floor: number;
  slotNumber: number;
  status: SlotStatus;
  vehicleType: VehicleType;
  currentSession?: ParkingSession;
}

export interface ParkingSession {
  id: string;
  licensePlate: string;
  vehicleType: VehicleType;
  slotId: string;
  floor: number;
  slotNumber: number;
  entryTime: Date;
  exitTime?: Date;
  amount?: number;
  isPaid: boolean;
}

export interface Bill {
  id: string;
  type: 'entry' | 'exit';
  session: ParkingSession;
  generatedAt: Date;
  totalAmount?: number;
  duration?: string;
}

export interface FloorConfig {
  floor: number;
  name: string;
  vehicleType: VehicleType;
  totalSlots: number;
}

export const FLOOR_CONFIG: FloorConfig[] = [
  { floor: 0, name: 'Ground Floor', vehicleType: '2-wheeler', totalSlots: 20 },
  { floor: 1, name: '1st Floor', vehicleType: '2-wheeler', totalSlots: 20 },
  { floor: 2, name: '2nd Floor', vehicleType: '4-wheeler', totalSlots: 15 },
  { floor: 3, name: '3rd Floor', vehicleType: '4-wheeler', totalSlots: 15 },
];

export const RATES = {
  '2-wheeler': 10, // per hour
  '4-wheeler': 20, // per hour
};
