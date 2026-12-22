package com.rk.cab_booking_system.services.Implementations;

import com.rk.cab_booking_system.entities.Driver;
import com.rk.cab_booking_system.entities.Ride;
import com.rk.cab_booking_system.entities.RideRequest;
import com.rk.cab_booking_system.entities.Rider;
import com.rk.cab_booking_system.entities.enums.RideRequestStatus;
import com.rk.cab_booking_system.entities.enums.RideStatus;
import com.rk.cab_booking_system.exceptions.ResourceNotFoundException;
import com.rk.cab_booking_system.repositories.RideRepository;
import com.rk.cab_booking_system.services.MailSenderService;
import com.rk.cab_booking_system.services.RideRequestService;
import com.rk.cab_booking_system.services.RideService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
@Slf4j
public class RideServiceImpl implements RideService {

    private final RideRepository rideRepository;
    private final ModelMapper modelMapper;
    private final RideRequestService rideRequestService;
    private final MailSenderService mailSenderService;

    @Override
    public Ride getRideById(Long rideId) {
        log.debug("Fetching ride by id: {}", rideId);
        return rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride not Found with Id: " + rideId));
    }

    @Override
    public Ride createNewRide(RideRequest rideRequest, Driver driver) {
        log.info("Creating ride: rideRequestId={}, driverId={}, riderId={}, vehicleType={}, fare={}",
                rideRequest.getId(), driver.getId(), rideRequest.getRider().getId(),
                rideRequest.getVehicleType(), rideRequest.getFare());

        rideRequest.setRideRequestStatus(RideRequestStatus.CONFIRMED);
        Ride ride = modelMapper.map(rideRequest, Ride.class);

        String otp = generateOtp();
        ride.setRideStatus(RideStatus.CONFIRMED);
        ride.setVehicleType(rideRequest.getVehicleType());
        ride.setDriver(driver);
        ride.setOtp(otp);
        ride.setId(null);

        String riderEmail = rideRequest.getRider().getUser().getEmail();
        mailSenderService.sendEmail(
                riderEmail,
                "Your Ride OTP - Cab Booking System",
                "Your driver has accepted the ride.\n" +
                        "Your OTP to start the ride is: " + otp + "\n" +
                        "Please share this OTP with your driver when they arrive."
        );
        log.info("OTP email dispatched to: {}", riderEmail);

        rideRequestService.update(rideRequest);
        Ride savedRide = rideRepository.save(ride);
        log.info("Ride created: id={}, status={}, driverId={}, fare={}", savedRide.getId(), savedRide.getRideStatus(), driver.getId(), savedRide.getFare());

        return savedRide;
    }

    @Override
    public Ride updateRideStatus(Ride ride, RideStatus rideStatus) {
        RideStatus oldStatus = ride.getRideStatus();
        ride.setRideStatus(rideStatus);
        Ride savedRide = rideRepository.save(ride);
        log.info("Ride {} status: {} -> {}", ride.getId(), oldStatus, rideStatus);
        return savedRide;
    }

    @Override
    public Page<Ride> getAllRidesOfRider(Rider rider, PageRequest pageRequest) {
        log.debug("Fetching rides for riderId: {}, page: {}", rider.getId(), pageRequest.getPageNumber());
        return rideRepository.findByRider(rider, pageRequest);
    }

    @Override
    public Page<Ride> getAllRidesOfDriver(Driver driver, PageRequest pageRequest) {
        log.debug("Fetching rides for driverId: {}, page: {}", driver.getId(), pageRequest.getPageNumber());
        return rideRepository.findByDriver(driver, pageRequest);
    }

    @Override
    public Ride getActiveRideOfRider(Rider rider) {
        log.debug("Looking up active ride for riderId: {}", rider.getId());
        return rideRepository.findByRiderAndRideStatusIn(rider, List.of(RideStatus.CONFIRMED, RideStatus.ONGOING))
                .orElseThrow(() -> new ResourceNotFoundException("No active ride found for rider id: " + rider.getId()));
    }

    @Override
    public Ride getActiveRideOfDriver(Driver driver) {
        log.debug("Looking up active ride for driverId: {}", driver.getId());
        return rideRepository.findByDriverAndRideStatusIn(driver, List.of(RideStatus.CONFIRMED, RideStatus.ONGOING))
                .orElseThrow(() -> new ResourceNotFoundException("No active ride found for driver id: " + driver.getId()));
    }

    public String generateOtp() {
        Random random = new Random();
        int num = random.nextInt(10000);
        return String.format("%04d", num);
    }
}
