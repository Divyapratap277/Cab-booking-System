package com.rk.cab_booking_system.strategies;

import com.rk.cab_booking_system.entities.Driver;
import com.rk.cab_booking_system.entities.RideRequest;

import java.util.List;

public interface DriverMatchStrategy {

    List<Driver> findMatchingDriver(RideRequest rideRequest);

}
