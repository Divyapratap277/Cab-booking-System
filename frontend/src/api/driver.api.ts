import api from './axiosInstance';
import type { DriverDto } from '../types/driver.types';
import type { RiderDto } from '../types/rider.types';
import type { RideDto, RideStartOtpDto, RatingDto, PointDto } from '../types/ride.types';
import type { WalletDto } from '../types/wallet.types';
import type { Page } from '../types/api.types';

interface AvailabilityDto {
  available: boolean;
  location?: PointDto; // required when available=true, omit when going offline
}

// PATCH /driver/availability — body: { available, location? }
export const setAvailability = async (dto: AvailabilityDto): Promise<DriverDto> => {
  const { data } = await api.patch<DriverDto>('/driver/availability', dto);
  return data;
};

// PATCH /driver/location — store/update driver's current position
export const updateLocation = async (location: PointDto): Promise<DriverDto> => {
  const { data } = await api.patch<DriverDto>('/driver/location', location);
  return data;
};

export const acceptRide = async (rideRequestId: number): Promise<RideDto> => {
  const { data } = await api.post<RideDto>(`/driver/acceptRide/${rideRequestId}`);
  return data;
};

export const startRide = async (
  rideId: number,
  dto: RideStartOtpDto,
): Promise<RideDto> => {
  const { data } = await api.post<RideDto>(`/driver/startRide/${rideId}`, dto);
  return data;
};

export const endRide = async (rideId: number): Promise<RideDto> => {
  const { data } = await api.post<RideDto>(`/driver/endRide/${rideId}`);
  return data;
};

export const cancelRide = async (rideId: number): Promise<RideDto> => {
  const { data } = await api.post<RideDto>(`/driver/cancelRide/${rideId}`);
  return data;
};

export const rateRider = async (dto: RatingDto): Promise<RiderDto> => {
  const { data } = await api.post<RiderDto>('/driver/rateRider', dto);
  return data;
};

export const getMyProfile = async (): Promise<DriverDto> => {
  const { data } = await api.get<DriverDto>('/driver/getMyProfile');
  return data;
};

export const getAllMyRides = async (
  pageNumber = 0,
  pageSize = 10,
): Promise<Page<RideDto>> => {
  const { data } = await api.get<Page<RideDto>>('/driver/getAllMyRides', {
    params: { pageNumber, pageSize },
  });
  return data;
};

export const getCurrentRide = async (): Promise<RideDto> => {
  const { data } = await api.get<RideDto>('/driver/currentRide');
  return data;
};

export const getWallet = async (): Promise<WalletDto> => {
  const { data } = await api.get<WalletDto>('/driver/wallet');
  return data;
};

export const topUpWallet = async (dto: { amount: number }): Promise<WalletDto> => {
  const { data } = await api.post<WalletDto>('/driver/wallet/topup', dto);
  return data;
};
