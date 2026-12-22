package com.rk.cab_booking_system.services.Implementations;

import com.rk.cab_booking_system.dtos.DriverDto;
import com.rk.cab_booking_system.dtos.PointDto;
import com.rk.cab_booking_system.dtos.RideDto;
import com.rk.cab_booking_system.dtos.RiderDto;
import com.rk.cab_booking_system.dtos.WalletDto;
import com.rk.cab_booking_system.utils.GeometryUtils;
import com.rk.cab_booking_system.entities.Driver;
import com.rk.cab_booking_system.entities.Ride;
import com.rk.cab_booking_system.entities.RideRequest;
import com.rk.cab_booking_system.entities.User;
import com.rk.cab_booking_system.entities.Wallet;
import com.rk.cab_booking_system.entities.enums.RideRequestStatus;
import com.rk.cab_booking_system.entities.enums.RideStatus;
import com.rk.cab_booking_system.exceptions.ResourceNotFoundException;
import com.rk.cab_booking_system.repositories.DriverRepository;
import com.rk.cab_booking_system.repositories.RideRequestRepository;
import com.rk.cab_booking_system.services.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class DriverServiceImpl implements DriverService {

    private final RideRequestService rideRequestService;
    private final RideService rideService;
    private final DriverRepository driverRepository;
    private final ModelMapper modelMapper;
    private final PaymentService paymentService;
    private final RideRequestRepository rideRequestRepository;
    private final RatingService ratingService;
    private final WalletService walletService;

    @Override
    public RideDto acceptRide(Long rideRequestId) {
        RideRequest rideRequest = rideRequestService.findRideRequestById(rideRequestId);

        if (!rideRequest.getRideRequestStatus().equals(RideRequestStatus.PENDING)) {
            log.warn("Ride request {} already handled, status: {}", rideRequestId, rideRequest.getRideRequestStatus());
            throw new RuntimeException("Ride Has been Accepted by Another Driver: Status " + rideRequest.getRideRequestStatus());
        }

        Driver driver = getCurrentDriver();
        log.info("Driver {} accepting ride request id: {}", driver.getId(), rideRequestId);

        if (!driver.getAvailable()) {
            log.warn("Driver {} is unavailable to accept ride request {}", driver.getId(), rideRequestId);
            throw new RuntimeException("Driver cannot accept Ride because of availability");
        }

        rideRequest.setRideRequestStatus(RideRequestStatus.CONFIRMED);
        rideRequestRepository.save(rideRequest);

        Driver savedDriver = updateDriverAvailability(driver, false);
        Ride ride = rideService.createNewRide(rideRequest, savedDriver);
        log.info("Ride accepted: rideId={}, driverId={}, riderId={}, fare={}", ride.getId(), savedDriver.getId(), rideRequest.getRider().getId(), rideRequest.getFare());

        RideDto rideDto = modelMapper.map(ride, RideDto.class);
        rideDto.setOtp(null);
        return rideDto;
    }

    @Override
    public RideDto cancelRide(Long rideId) {
        Ride ride = rideService.getRideById(rideId);
        Driver driver = getCurrentDriver();

        if (!ride.getDriver().equals(driver)) {
            log.warn("Driver {} attempted to cancel ride {} owned by driver {}", driver.getId(), rideId, ride.getDriver().getId());
            throw new RuntimeException(driver.getUser().getName() + " Does not belongs to This Ride");
        }

        if (!ride.getRideStatus().equals(RideStatus.CONFIRMED)) {
            log.warn("Cannot cancel ride {} - invalid status: {}", rideId, ride.getRideStatus());
            throw new RuntimeException("Cannot Cancel the Ride, Invalid Status " + ride.getRideStatus());
        }

        log.info("Driver {} cancelling rideId: {}", driver.getId(), rideId);
        rideService.updateRideStatus(ride, RideStatus.CANCELLED);
        updateDriverAvailability(driver, true);
        log.info("Ride {} cancelled by driver {}", rideId, driver.getId());

        return modelMapper.map(ride, RideDto.class);
    }

    @Override
    public RideDto startRide(Long rideId, String rideStarOtp) {
        Ride ride = rideService.getRideById(rideId);
        Driver driver = getCurrentDriver();

        if (!driver.equals(ride.getDriver())) {
            log.warn("Driver {} attempted to start ride {} owned by driver {}", driver.getId(), rideId, ride.getDriver().getId());
            throw new RuntimeException("Driver cannot start the ride because he has not accepted the RideRequest");
        }

        if (!ride.getRideStatus().equals(RideStatus.CONFIRMED)) {
            log.warn("Cannot start ride {} - invalid status: {}", rideId, ride.getRideStatus());
            throw new RuntimeException("Ride is NOT CONFIRMED hence cannot be started, STATUS: " + ride.getRideStatus());
        }

        if (!ride.getOtp().equals(rideStarOtp)) {
            log.warn("OTP mismatch for rideId: {}, driverId: {} - invalid OTP provided", rideId, driver.getId());
            throw new RuntimeException("INVALID OTP");
        }

        log.info("Driver {} starting rideId: {}", driver.getId(), rideId);
        ride.setStartedAt(LocalDateTime.now());
        Ride savedRide = rideService.updateRideStatus(ride, RideStatus.ONGOING);

        paymentService.createNewPayment(savedRide);
        ratingService.createRating(ride);
        log.info("Ride {} started: driverId={}, startedAt={}", rideId, driver.getId(), savedRide.getStartedAt());

        return modelMapper.map(savedRide, RideDto.class);
    }

    @Override
    @Transactional
    public RideDto endRide(Long rideId) {
        Ride ride = rideService.getRideById(rideId);
        Driver driver = getCurrentDriver();

        if (!driver.equals(ride.getDriver())) {
            log.warn("Driver {} attempted to end ride {} owned by driver {}", driver.getId(), rideId, ride.getDriver().getId());
            throw new RuntimeException("Driver cannot start the ride because he has not accepted the RideRequest");
        }

        if (!ride.getRideStatus().equals(RideStatus.ONGOING)) {
            log.warn("Cannot end ride {} - invalid status: {}", rideId, ride.getRideStatus());
            throw new RuntimeException("Ride is NOT ONGOING   hence cannot be ENDED, STATUS: " + ride.getRideStatus());
        }

        log.info("Driver {} ending rideId: {}", driver.getId(), rideId);
        ride.setEndedAt(LocalDateTime.now());
        rideService.updateRideStatus(ride, RideStatus.ENDED);
        updateDriverAvailability(driver, true);
        log.info("Ride {} ended: driverId={}, endedAt={}", rideId, driver.getId(), ride.getEndedAt());

        paymentService.processPayment(ride);

        return modelMapper.map(ride, RideDto.class);
    }

    @Override
    public RiderDto rateRider(Long rideId, Double rating) {
        Ride ride = rideService.getRideById(rideId);
        Driver driver = getCurrentDriver();

        if (!driver.equals(ride.getDriver())) {
            log.warn("Driver {} attempted to rate rider on ride {} owned by driver {}", driver.getId(), rideId, ride.getDriver().getId());
            throw new RuntimeException("Cant Rate Rider, Because Driver does not owns this Ride");
        }

        if (!ride.getRideStatus().equals(RideStatus.ENDED)) {
            log.warn("Cannot rate rider - ride {} is not ENDED, status: {}", rideId, ride.getRideStatus());
            throw new RuntimeException("Ride is NOT ENDED hence cannot be Rate Rider, STATUS: " + ride.getRideStatus());
        }

        log.info("Driver {} rating rider for rideId: {}, rating: {}", driver.getId(), rideId, rating);
        RiderDto riderDto = ratingService.rateRider(ride, rating);
        log.info("Rider rated: rideId={}, riderId={}", rideId, riderDto.getId());

        return riderDto;
    }

    @Override
    public DriverDto getMyProfile() {
        Driver currentDriver = getCurrentDriver();
        log.debug("Fetching profile for driverId: {}", currentDriver.getId());
        return modelMapper.map(currentDriver, DriverDto.class);
    }

    @Override
    public Page<RideDto> getAllMyRides(PageRequest pageRequest) {
        Driver driver = getCurrentDriver();
        log.debug("Fetching rides for driverId: {}, page: {}, size: {}", driver.getId(), pageRequest.getPageNumber(), pageRequest.getPageSize());
        return rideService.getAllRidesOfDriver(driver, pageRequest).map(
                ride -> modelMapper.map(ride, RideDto.class)
        );
    }

    @Override
    public Driver getCurrentDriver() {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        log.debug("Resolving current driver for userId: {}", user.getId());
        return driverRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not Associated with User Id: " + user.getId()));
    }

    @Override
    public DriverDto updateAvailability(Boolean available, PointDto location) {
        Driver driver = getCurrentDriver();

        if (!available && !driver.getAvailable()) {
            log.warn("Driver {} tried to go offline but is already offline", driver.getId());
            throw new RuntimeException("Driver is already Offline");
        }
        if (available && driver.getAvailable()) {
            log.warn("Driver {} tried to go online but is already online", driver.getId());
            throw new RuntimeException("Driver is already Online");
        }

        if (available) {
            if (location == null) {
                log.warn("Driver {} attempted to go online without providing location", driver.getId());
                throw new RuntimeException("Location is required to go online");
            }
            driver.setCurrentLocation(GeometryUtils.createPoint(location));
            log.info("Driver {} location set to [{}, {}] on going online",
                    driver.getId(), location.getCoordinates()[0], location.getCoordinates()[1]);
        }

        log.info("Driver {} availability: {} -> {}", driver.getId(), driver.getAvailable(), available);
        driver.setAvailable(available);
        return modelMapper.map(driverRepository.save(driver), DriverDto.class);
    }

    @Override
    public DriverDto updateLocation(PointDto location) {
        Driver driver = getCurrentDriver();
        log.info("Updating location for driverId: {}, coordinates: [{}, {}]",
                driver.getId(), location.getCoordinates()[0], location.getCoordinates()[1]);

        driver.setCurrentLocation(GeometryUtils.createPoint(location));
        Driver savedDriver = driverRepository.save(driver);
        log.info("Location updated: driverId={}, coordinates=[{}, {}]",
                savedDriver.getId(), location.getCoordinates()[0], location.getCoordinates()[1]);

        return modelMapper.map(savedDriver, DriverDto.class);
    }

    @Override
    public Driver updateDriverAvailability(Driver driver, Boolean available) {
        log.debug("Updating availability for driverId: {} -> {}", driver.getId(), available);
        driver.setAvailable(available);
        return driverRepository.save(driver);
    }

    @Override
    public Driver createNewDriver(Driver driver) {
        log.info("Creating driver profile for userId: {}", driver.getUser().getId());
        Driver savedDriver = driverRepository.save(driver);
        log.info("Driver profile created: driverId={}, userId={}", savedDriver.getId(), driver.getUser().getId());
        return savedDriver;
    }

    @Override
    public RideDto getCurrentRide() {
        Driver driver = getCurrentDriver();
        log.debug("Fetching active ride for driverId: {}", driver.getId());
        RideDto rideDto = modelMapper.map(rideService.getActiveRideOfDriver(driver), RideDto.class);
        rideDto.setOtp(null);
        return rideDto;
    }

    @Override
    public WalletDto getMyWallet() {
        Driver driver = getCurrentDriver();
        log.debug("Fetching wallet for driverId: {}", driver.getId());
        Wallet wallet = walletService.findByUser(driver.getUser());
        WalletDto walletDto = modelMapper.map(wallet, WalletDto.class);
        walletDto.setTransactions(null);
        return walletDto;
    }

    @Override
    public WalletDto topUpWallet(Double amount) {
        Driver driver = getCurrentDriver();
        log.info("Wallet top-up: driverId={}, amount={}", driver.getId(), amount);
        Wallet wallet = walletService.topUpWallet(driver.getUser(), amount);
        log.info("Wallet topped up: driverId={}, amount={}, newBalance={}", driver.getId(), amount, wallet.getBalance());
        WalletDto walletDto = modelMapper.map(wallet, WalletDto.class);
        walletDto.setTransactions(null);
        return walletDto;
    }
}
