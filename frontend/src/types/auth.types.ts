import type { Role } from "./enum.types";

export interface UserDto {
  id: number;
  name: string;
  email: string;
  roles: Role[];
}

export interface SignupDto {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface LoginResponseDto {
  accessToken: string;
}