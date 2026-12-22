package com.rk.cab_booking_system.services;

import com.rk.cab_booking_system.dtos.DriverDto;
import com.rk.cab_booking_system.dtos.RiderDto;
import com.rk.cab_booking_system.entities.Ride;

public interface RatingService {



    DriverDto rateDriver(Ride ride, Double rating);
    RiderDto rateRider(Ride ride, Double rating);


    void createRating(Ride ride);
}
