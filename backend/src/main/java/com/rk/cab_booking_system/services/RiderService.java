package com.rk.cab_booking_system.services;

import com.rk.cab_booking_system.dtos.*;
import com.rk.cab_booking_system.entities.Rider;
import com.rk.cab_booking_system.entities.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

import java.util.List;

public interface RiderService {

    RideRequestDto requestRide(RideRequestDto rideRequestDto);

    List<FareEstimateDto> getFareEstimates(PointDto pickup, PointDto dropoff);

    RideDto cancelRide(Long rideId);

    DriverDto rateDriver(Long rideId, Double rating);

    RiderDto getMyProfile();

    Page<RideDto> getAllMyRides(PageRequest pageRequest);

    Rider createRider(User mappedUser);

    Rider getCurrentRider();

    RideDto getCurrentRide();

    WalletDto getMyWallet();

    Page<WalletTransactionDto> getWalletTransactions(PageRequest pageRequest);

    WalletDto topUpWallet(Double amount);
}
