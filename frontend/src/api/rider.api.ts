import api from './axiosInstance';
import type { RiderDto } from '../types/rider.types';
import type { DriverDto } from '../types/driver.types';
import type {
  RideRequestDto,
  RideDto,
  FareEstimateRequestDto,
  FareEstimateDto,
  RatingDto,
} from '../types/ride.types';
import type { WalletDto, WalletTransactionDto, TopUpWalletRequestDto } from '../types/wallet.types';
import type { Page } from '../types/api.types';

export const requestRide = async (dto: RideRequestDto): Promise<RideRequestDto> => {
  const { data } = await api.post<RideRequestDto>('/riders/rideRequest', dto);
  return data;
};

export const cancelRide = async (rideId: number): Promise<RideDto> => {
  const { data } = await api.post<RideDto>(`/riders/cancelRide/${rideId}`);
  return data;
};

export const rateDriver = async (dto: RatingDto): Promise<DriverDto> => {
  const { data } = await api.post<DriverDto>('/riders/rateDriver', dto);
  return data;
};

export const getFareEstimates = async (
  dto: FareEstimateRequestDto,
): Promise<FareEstimateDto[]> => {
  const { data } = await api.post<FareEstimateDto[]>('/riders/getFareEstimates', dto);
  return data;
};

export const getMyProfile = async (): Promise<RiderDto> => {
  const { data } = await api.get<RiderDto>('/riders/getMyProfile');
  return data;
};

export const getAllMyRides = async (
  pageNumber = 0,
  pageSize = 10,
): Promise<Page<RideDto>> => {
  const { data } = await api.get<Page<RideDto>>('/riders/getAllMyRides', {
    params: { pageNumber, pageSize },
  });
  return data;
};

export const getCurrentRide = async (): Promise<RideDto> => {
  const { data } = await api.get<RideDto>('/riders/currentRide');
  return data;
};

export const getWallet = async (): Promise<WalletDto> => {
  const { data } = await api.get<WalletDto>('/riders/wallet');
  return data;
};

export const getWalletTransactions = async (
  pageNumber = 0,
  pageSize = 10,
): Promise<Page<WalletTransactionDto>> => {
  const { data } = await api.get<Page<WalletTransactionDto>>('/riders/walletTransactions', {
    params: { pageNumber, pageSize },
  });
  return data;
};

export const topUpWallet = async (dto: TopUpWalletRequestDto): Promise<WalletDto> => {
  const { data } = await api.post<WalletDto>('/riders/wallet/topup', dto);
  return data;
};
