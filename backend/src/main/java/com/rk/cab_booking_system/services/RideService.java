package com.rk.cab_booking_system.services;

import com.rk.cab_booking_system.entities.Driver;
import com.rk.cab_booking_system.entities.Ride;
import com.rk.cab_booking_system.entities.RideRequest;
import com.rk.cab_booking_system.entities.Rider;
import com.rk.cab_booking_system.entities.enums.RideStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

public interface RideService {

    Ride getRideById(Long rideId);

    Ride createNewRide(RideRequest rideRequest, Driver driver);

    Ride updateRideStatus(Ride Ride, RideStatus rideStatus);

    Page<Ride> getAllRidesOfRider(Rider rider, PageRequest pageRequest);

    Page<Ride> getAllRidesOfDriver(Driver driver, PageRequest pageRequest);

    Ride getActiveRideOfRider(Rider rider);

    Ride getActiveRideOfDriver(Driver driver);

}
