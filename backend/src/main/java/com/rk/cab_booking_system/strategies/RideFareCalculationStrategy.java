package com.rk.cab_booking_system.strategies;

import com.rk.cab_booking_system.entities.RideRequest;

public interface RideFareCalculationStrategy {

    Double RIDE_FARE_MULTIPLIYER = 10.00;

    Double MINI_VEHICLE_MULTIPLIER = RIDE_FARE_MULTIPLIYER * 1.0;
    Double SEDAN_VEHICLE_MULTIPLIER = RIDE_FARE_MULTIPLIYER * 2.0;
    Double SUV_VEHICLE_MULTIPLIER = RIDE_FARE_MULTIPLIYER * 3.0;

    Double calculateFare(RideRequest rideRequest);
}
