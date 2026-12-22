package com.rk.cab_booking_system.strategies.impl;

import com.rk.cab_booking_system.entities.Driver;
import com.rk.cab_booking_system.entities.RideRequest;
import com.rk.cab_booking_system.repositories.DriverRepository;
import com.rk.cab_booking_system.strategies.DriverMatchStrategy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class DriverMatchingNearestDriverStrategy implements DriverMatchStrategy {

    private final DriverRepository driverRepository;

    @Override
    public List<Driver> findMatchingDriver(RideRequest rideRequest) {
        log.info("Finding nearest drivers: rideRequestId={}, vehicleType={}, pickupLocation=[{},{}]",
                rideRequest.getId(), rideRequest.getVehicleType(),
                rideRequest.getPickUpLocation().getX(), rideRequest.getPickUpLocation().getY());

        List<Driver> drivers = driverRepository.findTopTenNearestMatchingDrivers(
                rideRequest.getPickUpLocation(), rideRequest.getVehicleType().name());

        log.info("Nearest driver match: found {} available {} drivers for rideRequestId={}",
                drivers.size(), rideRequest.getVehicleType(), rideRequest.getId());

        return drivers;
    }
}
