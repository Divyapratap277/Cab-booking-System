import type { UserDto } from "./auth.types";

export interface RiderDto {
  id: number;
  user: UserDto;
  rating: number;
}