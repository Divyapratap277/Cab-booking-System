package com.rk.cab_booking_system.services;

import com.rk.cab_booking_system.dtos.DriverDto;
import com.rk.cab_booking_system.dtos.PointDto;
import com.rk.cab_booking_system.dtos.RideDto;
import com.rk.cab_booking_system.dtos.RiderDto;
import com.rk.cab_booking_system.dtos.WalletDto;
import com.rk.cab_booking_system.entities.Driver;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

public interface DriverService {

    RideDto acceptRide(Long rideRequestId);

    RideDto cancelRide(Long rideId);

    RideDto startRide(Long rideId, String rideStartOtpDto);

    RideDto endRide(Long rideId);

    RiderDto rateRider(Long rideId, Double rating);

    DriverDto getMyProfile();

    Page<RideDto> getAllMyRides(PageRequest pageRequest);

    Driver getCurrentDriver();

    DriverDto updateAvailability(Boolean available, PointDto location);

    DriverDto updateLocation(PointDto location);

    Driver updateDriverAvailability(Driver driver, Boolean available);

    Driver createNewDriver(Driver driver);

    RideDto getCurrentRide();

    WalletDto getMyWallet();

    WalletDto topUpWallet(Double amount);

}
