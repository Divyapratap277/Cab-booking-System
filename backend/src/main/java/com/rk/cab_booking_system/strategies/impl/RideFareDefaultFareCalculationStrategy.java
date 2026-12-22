package com.rk.cab_booking_system.strategies.impl;

import com.rk.cab_booking_system.entities.RideRequest;
import com.rk.cab_booking_system.services.DistanceService;
import com.rk.cab_booking_system.strategies.RideFareCalculationStrategy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class RideFareDefaultFareCalculationStrategy implements RideFareCalculationStrategy {

    private final DistanceService distanceService;

    @Override
    public Double calculateFare(RideRequest rideRequest) {
        double distance = distanceService.calculateDistance(
                rideRequest.getPickUpLocation(), rideRequest.getDropOffLocation());

        Double multiplier = switch (rideRequest.getVehicleType()) {
            case MINI -> MINI_VEHICLE_MULTIPLIER;
            case SEDAN -> SEDAN_VEHICLE_MULTIPLIER;
            case SUV -> SUV_VEHICLE_MULTIPLIER;
        };

        Double fare = distance * multiplier;
        log.debug("Default fare: vehicleType={}, distance={} km, multiplier={}, fare={}",
                rideRequest.getVehicleType(), distance, multiplier, fare);

        return fare;
    }
}
