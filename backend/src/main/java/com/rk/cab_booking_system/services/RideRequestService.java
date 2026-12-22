package com.rk.cab_booking_system.services;

import com.rk.cab_booking_system.entities.RideRequest;

public interface RideRequestService {

    RideRequest findRideRequestById(Long rideRequestId);


    void update(RideRequest rideRequest);
}

