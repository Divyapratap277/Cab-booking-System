import type { DriverDto, RideRequestStatus, RideStatus, VehicleType } from "./driver.types";
import type { PaymentMethod } from "./enum.types";
import type { RiderDto } from "./rider.types";

export interface RideRequestDto {
  id?: number;
  pickUpLocation: PointDto;
  dropOffLocation: PointDto;
  vehicleType: VehicleType;
  fare?: number;
  requestedTime?: string;
  rider?: RiderDto;
  paymentMethod: PaymentMethod;
  rideRequestStatus?: RideRequestStatus;
}

export interface RideDto {
  id: number;
  pickUpLocation: PointDto;
  dropOffLocation: PointDto;
  createdTime: string;
  rider: RiderDto;
  driver: DriverDto | null;
  paymentMethod: PaymentMethod;
  rideStatus: RideStatus;
  fare: number;
  startedAt: string | null;
  endedAt: string | null;
  vehicleType: VehicleType;
  otp: string | null;
}

export interface FareEstimateDto {
  vehicleType: VehicleType;
  fare: number;
}


export interface FareEstimateRequestDto {
  pickupLoc: PointDto;
  dropoffLoc: PointDto;
}

export interface RatingDto {
  rideId: number;
  rating: number; // 1.0 – 5.0
}

export interface RideStartOtpDto {
  otp: string; // exactly 4 digits
}

export interface PointDto {
  coordinates: [number, number]; // [longitude, latitude]
  type: 'Point';
}
