import { create } from 'zustand';
import type { DriverDto } from '../types/driver.types';
import type { RideRequestDto } from '../types/ride.types';

interface DriverState {
  profile: DriverDto | null;
  incomingRequest: RideRequestDto | null;

  setProfile: (profile: DriverDto) => void;
  clearProfile: () => void;
  setIncomingRequest: (request: RideRequestDto) => void;
  clearIncomingRequest: () => void;
}

export const useDriverStore = create<DriverState>()((set) => ({
  profile: null,
  incomingRequest: null,

  setProfile: (profile) => set({ profile }),
  clearProfile: () => set({ profile: null }),
  setIncomingRequest: (request) => set({ incomingRequest: request }),
  clearIncomingRequest: () => set({ incomingRequest: null }),
}));
