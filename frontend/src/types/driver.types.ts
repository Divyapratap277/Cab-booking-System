import type { UserDto } from "./auth.types";

export type VehicleType = 'MINI' | 'SEDAN' | 'SUV';

export type RideStatus = 'CONFIRMED' | 'ONGOING' | 'ENDED' | 'CANCELLED';

export type RideRequestStatus =
  | 'PENDING'
  | 'CANCELLED'
  | 'BOOKED'
  | 'CONFIRMED'
  | 'ENDED';
export interface VehicleDto {
  id?: number;
  vehicleId: string;
  vehicleType: VehicleType;
  capacity: number;
  model: string;
}

export interface DriverDto {
  id: number;
  user: UserDto;
  rating: number;
  available: boolean;
  vehicleDto: VehicleDto | null;
  vehicle?: VehicleDto | null;
}


// Used by admin to onboard a new driver — sent alongside userId path variable
export type OnboardDriverDto = VehicleDto;