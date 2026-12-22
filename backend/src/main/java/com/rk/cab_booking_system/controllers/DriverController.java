package com.rk.cab_booking_system.controllers;


import com.rk.cab_booking_system.dtos.*;
import com.rk.cab_booking_system.services.DriverService;
import com.rk.cab_booking_system.services.SseService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.annotation.Secured;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@Slf4j
@RestController
@RequestMapping("/driver")
@RequiredArgsConstructor
@Secured("ROLE_DRIVER")
public class DriverController {

    private final DriverService driverService;
    private final SseService sseService;


    @PatchMapping("/availability")
    public ResponseEntity<DriverDto> updateAvailability(@Valid @RequestBody DriverAvailabilityRequestDto requestDto) {
        log.info("Driver updating availability to: {}, locationProvided: {}",
                requestDto.getAvailable(), requestDto.getLocation() != null);
        return ResponseEntity.ok(driverService.updateAvailability(requestDto.getAvailable(), requestDto.getLocation()));
    }

    @PatchMapping("/location")
    public ResponseEntity<DriverDto> updateLocation(@Valid @RequestBody PointDto pointDto) {
        log.info("Driver updating location: [{}, {}]", pointDto.getCoordinates()[0], pointDto.getCoordinates()[1]);
        return ResponseEntity.ok(driverService.updateLocation(pointDto));
    }

    @GetMapping(path = "/subscribe", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter subscribeToRideRequests() {
        Long driverId = driverService.getCurrentDriver().getId();
        log.info("Driver {} subscribing to ride request notifications", driverId);
        return sseService.subscribe(driverId);
    }

    @PostMapping(path = "/acceptRide/{rideRequestId}")
    public ResponseEntity<RideDto> acceptRide(@PathVariable Long rideRequestId) {
        log.info("Driver accepting ride request: {}", rideRequestId);
        return ResponseEntity.ok(driverService.acceptRide(rideRequestId));
    }

    @PostMapping(path = "/startRide/{rideId}")
    public ResponseEntity<RideDto> startRide(@PathVariable Long rideId,
                                             @Valid @RequestBody RideStartOtpDto rideStartOtpDto) {
        log.info("Driver starting ride: {}", rideId);
        return ResponseEntity.ok(driverService.startRide(rideId, rideStartOtpDto.getOtp()));
    }

    @PostMapping(path = "/endRide/{rideId}")
    public ResponseEntity<RideDto> endRide(@PathVariable Long rideId) {
        log.info("Driver ending ride: {}", rideId);
        return ResponseEntity.ok(driverService.endRide(rideId));
    }

    @PostMapping("/cancelRide/{rideId}")
    public ResponseEntity<RideDto> cancelRide(@PathVariable Long rideId) {
        log.info("Driver cancelling ride: {}", rideId);
        return ResponseEntity.ok(driverService.cancelRide(rideId));
    }

    @PostMapping("/rateRider")
    public ResponseEntity<RiderDto> rateRider(@Valid @RequestBody RatingDto ratingDto) {
        log.info("Driver rating rider for rideId: {}", ratingDto.getRideId());
        return ResponseEntity.ok(driverService.rateRider(ratingDto.getRideId(), ratingDto.getRating()));
    }


    //No need to give  ride id because spring security will handle
    @GetMapping("/getMyProfile")
    public ResponseEntity<DriverDto> getMyProfile() {
        log.info("Driver fetching their profile");
        return ResponseEntity.ok(driverService.getMyProfile());
    }


    @GetMapping("/getAllMyRides")
    public ResponseEntity<Page<RideDto>> getAllMyRides(@RequestParam(defaultValue = "0") Integer pageNumber,
                                                       @RequestParam(defaultValue = "10") Integer pageSize,
                                                       @RequestParam(defaultValue = "createdTime") String sotBy) {
        log.info("Driver fetching all rides, page: {}, size: {}", pageNumber, pageSize);
        PageRequest pageRequest = PageRequest.of(pageNumber, pageSize, Sort.by(Sort.Direction.DESC, sotBy));
        return ResponseEntity.ok(driverService.getAllMyRides(pageRequest));
    }

    @GetMapping("/currentRide")
    public ResponseEntity<RideDto> getCurrentRide() {
        log.info("Driver fetching current active ride");
        return ResponseEntity.ok(driverService.getCurrentRide());
    }

    @GetMapping("/wallet")
    public ResponseEntity<WalletDto> getMyWallet() {
        log.info("Driver fetching wallet balance");
        return ResponseEntity.ok(driverService.getMyWallet());
    }

    @PostMapping("/wallet/topup")
    public ResponseEntity<WalletDto> topUpWallet(@Valid @RequestBody TopUpWalletRequestDto topUpRequest) {
        log.info("Driver topping up wallet with amount: {}", topUpRequest.getAmount());
        return ResponseEntity.ok(driverService.topUpWallet(topUpRequest.getAmount()));
    }


//    @PostMapping(path = "/rateRider/{rideId}/{rating}")
//    public ResponseEntity<RiderDto> rateRider(@PathVariable Long rideId, @PathVariable Double rating) {
//        return ResponseEntity.ok(driverService.rateRider(rideId,rating));
//    } No need already defined up
}