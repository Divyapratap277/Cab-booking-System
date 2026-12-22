import api from './axiosInstance';
import type { SignupDto, LoginRequestDto, LoginResponseDto, UserDto } from '../types/auth.types';
import type { VehicleDto } from '../types/driver.types';
import type { DriverDto } from '../types/driver.types';

export const signup = async (dto: SignupDto): Promise<UserDto> => {
  const { data } = await api.post<UserDto>('/auth', dto);
  return data;
};

export const login = async (dto: LoginRequestDto): Promise<LoginResponseDto> => {
  const { data } = await api.post<LoginResponseDto>('/auth/login', dto);
  return data;
};

export const refreshToken = async (): Promise<LoginResponseDto> => {
  const { data } = await api.post<LoginResponseDto>('/auth/refresh', null);
  return data;
};

export const onboardDriver = async (
  userId: number,
  dto: VehicleDto,
): Promise<DriverDto> => {
  const { data } = await api.post<DriverDto>(`/auth/onBoardNewDriver/${userId}`, dto);
  return data;
};
