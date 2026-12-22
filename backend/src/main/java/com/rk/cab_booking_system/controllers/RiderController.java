package com.rk.cab_booking_system.controllers;


import com.rk.cab_booking_system.dtos.*;
import com.rk.cab_booking_system.services.RiderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.annotation.Secured;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/riders")
@Secured("ROLE_RIDER")
public class RiderController {

    private final RiderService riderService;

    @PostMapping("/rideRequest")
    public ResponseEntity<RideRequestDto> requestRide(@Valid @RequestBody RideRequestDto rideRequestDto) {
        log.info("Ride request received: vehicleType={}, paymentMethod={}", rideRequestDto.getVehicleType(), rideRequestDto.getPaymentMethod());
        RideRequestDto rideRequestDto1 = riderService.requestRide(rideRequestDto);
        log.info("Ride request created: id={}", rideRequestDto1.getId());
        return ResponseEntity.ok(rideRequestDto1);
    }

    @PostMapping("/cancelRide/{rideId}")
    public ResponseEntity<RideDto> cancelRide(@PathVariable Long rideId) {
        log.info("Rider cancelling ride: {}", rideId);
        return ResponseEntity.ok(riderService.cancelRide(rideId));
    }

    //TODO DRIVER RATING
    @PostMapping("/rateDriver")
    public ResponseEntity<DriverDto> rateDriver(@Valid @RequestBody RatingDto ratingDto) {
        log.info("Rider rating driver for rideId: {}", ratingDto.getRideId());
        return ResponseEntity.ok(riderService.rateDriver(ratingDto.getRideId(),ratingDto.getRating()));
    }

    //No need to give  ride id because spring security will handle
    @GetMapping("/getMyProfile")
    public ResponseEntity<RiderDto> getMyProfile() {
        log.info("Rider fetching their profile");
        return ResponseEntity.ok(riderService.getMyProfile());
    }

    @GetMapping("/getAllMyRides")
    public ResponseEntity<Page<RideDto>> getAllMyRides(@RequestParam(defaultValue = "0") Integer pageNumber,
                                                       @RequestParam(defaultValue = "10") Integer pageSize,
                                                       @RequestParam(defaultValue = "id") String sotBy) {
        log.info("Rider fetching all rides, page: {}, size: {}", pageNumber, pageSize);
        PageRequest pageRequest = PageRequest.of(pageNumber,pageSize, Sort.by(sotBy));

        return ResponseEntity.ok(riderService.getAllMyRides(pageRequest));
    }

    @PostMapping("/getFareEstimates")
    public ResponseEntity<List<FareEstimateDto>> getFareEstimates(@Valid @RequestBody FareEstimateRequestDto request) {
        log.info("Fare estimates requested: pickup={}, dropoff={}", request.getPickupLoc(), request.getDropoffLoc());
        return ResponseEntity.ok(riderService.getFareEstimates(request.getPickupLoc(), request.getDropoffLoc()));
    }

    @GetMapping("/currentRide")
    public ResponseEntity<RideDto> getCurrentRide() {
        log.info("Rider fetching current active ride");
        return ResponseEntity.ok(riderService.getCurrentRide());
    }

    @GetMapping("/wallet")
    public ResponseEntity<WalletDto> getMyWallet() {
        log.info("Rider fetching wallet balance");
        return ResponseEntity.ok(riderService.getMyWallet());
    }

    @GetMapping("/walletTransactions")
    public ResponseEntity<Page<WalletTransactionDto>> getWalletTransactions(
            @RequestParam(defaultValue = "0") Integer pageNumber,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        log.info("Rider fetching wallet transactions, page: {}", pageNumber);
        PageRequest pageRequest = PageRequest.of(pageNumber, pageSize);
        return ResponseEntity.ok(riderService.getWalletTransactions(pageRequest));
    }

    @PostMapping("/wallet/topup")
    public ResponseEntity<WalletDto> topUpWallet(@Valid @RequestBody TopUpWalletRequestDto topUpRequest) {
        log.info("Rider topping up wallet with amount: {}", topUpRequest.getAmount());
        return ResponseEntity.ok(riderService.topUpWallet(topUpRequest.getAmount()));
    }

}
