import { create } from 'zustand';
import type { RideDto, FareEstimateDto } from '../types/ride.types';

interface RideState {
  currentRide: RideDto | null;
  fareEstimates: FareEstimateDto[];

  setCurrentRide: (ride: RideDto) => void;
  clearCurrentRide: () => void;
  setFareEstimates: (estimates: FareEstimateDto[]) => void;
  clearFareEstimates: () => void;
}

export const useRideStore = create<RideState>()((set) => ({
  currentRide: null,
  fareEstimates: [],

  setCurrentRide: (ride) => set({ currentRide: ride }),
  clearCurrentRide: () => set({ currentRide: null }),
  setFareEstimates: (estimates) => set({ fareEstimates: estimates }),
  clearFareEstimates: () => set({ fareEstimates: [] }),
}));
