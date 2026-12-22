import api from './axiosInstance';
import type { DriverDto } from '../types/driver.types';
import type { RiderDto } from '../types/rider.types';
import type { RideDto } from '../types/ride.types';
import type { Page } from '../types/api.types';

export const getDrivers = async (
  pageNumber = 0,
  pageSize = 10,
  sortBy = 'id',
): Promise<Page<DriverDto>> => {
  const { data } = await api.get<Page<DriverDto>>('/admin/drivers', {
    params: { pageNumber, pageSize, sortBy },
  });
  return data;
};

export const getRiders = async (
  pageNumber = 0,
  pageSize = 10,
  sortBy = 'id',
): Promise<Page<RiderDto>> => {
  const { data } = await api.get<Page<RiderDto>>('/admin/riders', {
    params: { pageNumber, pageSize, sortBy },
  });
  return data;
};

export const getRides = async (
  pageNumber = 0,
  pageSize = 10,
  sortBy = 'id',
): Promise<Page<RideDto>> => {
  const { data } = await api.get<Page<RideDto>>('/admin/rides', {
    params: { pageNumber, pageSize, sortBy },
  });
  return data;
};

export const searchDriver = async (email: string): Promise<DriverDto> => {
  const { data } = await api.get<DriverDto>('/admin/drivers/search', {
    params: { email },
  });
  return data;
};

export const searchRider = async (email: string): Promise<RiderDto> => {
  const { data } = await api.get<RiderDto>('/admin/riders/search', {
    params: { email },
  });
  return data;
};

export const getRevenue = async (): Promise<number> => {
  const { data } = await api.get<number>('/admin/revenue');
  return data;
};

export const onboardDriver = async (
  userId: number,
  vehicle: { vehicleId: string; vehicleType: string; capacity: number; model: string },
): Promise<DriverDto> => {
  const { data } = await api.post<DriverDto>(`/admin/onBoardDriver/${userId}`, vehicle);
  return data;
};
