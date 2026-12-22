package com.rk.cab_booking_system.services.Implementations;

import com.rk.cab_booking_system.dtos.*;
import com.rk.cab_booking_system.entities.*;
import com.rk.cab_booking_system.entities.enums.RideRequestStatus;
import com.rk.cab_booking_system.entities.enums.RideStatus;
import com.rk.cab_booking_system.entities.enums.VehicleType;
import com.rk.cab_booking_system.services.*;
import com.rk.cab_booking_system.utils.GeometryUtils;
import com.rk.cab_booking_system.exceptions.ResourceNotFoundException;
import com.rk.cab_booking_system.repositories.RideRequestRepository;
import com.rk.cab_booking_system.repositories.RiderRepository;
import com.rk.cab_booking_system.strategies.RideFareCalculationStrategy;
import com.rk.cab_booking_system.strategies.RideStrategyManager;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class RiderServiceImpl implements RiderService {

    private final ModelMapper modelMapper;
    private final RideStrategyManager rideStrategyManager;
    private final RideRequestRepository rideRequestRepository;
    private final RiderRepository riderRepository;
    private final RideService rideService;
    private final DriverService driverService;
    private final RatingService ratingService;
    private final SseService sseService;
    private final WalletService walletService;

    @Transactional
    @Override
    public RideRequestDto requestRide(RideRequestDto rideRequestDto) {
        Rider rider = getCurrentRider();
        log.info("Ride request from riderId: {}, vehicleType: {}, paymentMethod: {}", rider.getId(), rideRequestDto.getVehicleType(), rideRequestDto.getPaymentMethod());

        RideRequest rideRequest = modelMapper.map(rideRequestDto, RideRequest.class);
        rideRequest.setRideRequestStatus(RideRequestStatus.PENDING);
        rideRequest.setRider(rider);

        Double fare = rideStrategyManager.rideFareCalculationStrategy().calculateFare(rideRequest);
        rideRequest.setFare(fare);
        log.debug("Fare calculated: {} for riderId: {}", fare, rider.getId());

        RideRequest savedRideRequest = rideRequestRepository.save(rideRequest);
        log.info("Ride request saved: id={}, riderId={}, fare={}", savedRideRequest.getId(), rider.getId(), fare);

        List<Driver> drivers = rideStrategyManager.driverMatchStrategy(rider.getRating()).findMatchingDriver(rideRequest);
        log.info("Notifying {} matched drivers for rideRequestId: {}", drivers.size(), savedRideRequest.getId());

        sseService.notifyDrivers(drivers, modelMapper.map(savedRideRequest, RideRequestDto.class));

        return modelMapper.map(savedRideRequest, RideRequestDto.class);
    }

    @Override
    public List<FareEstimateDto> getFareEstimates(PointDto pickup, PointDto dropoff) {
        log.info("Fare estimates requested: pickup=[{},{}], dropoff=[{},{}]",
                pickup.getCoordinates()[0], pickup.getCoordinates()[1],
                dropoff.getCoordinates()[0], dropoff.getCoordinates()[1]);

        RideFareCalculationStrategy strategy = rideStrategyManager.rideFareCalculationStrategy();

        List<FareEstimateDto> estimates = Arrays.stream(VehicleType.values())
                .map(vehicleType -> {
                    RideRequest rideRequest = new RideRequest();
                    rideRequest.setPickUpLocation(GeometryUtils.createPoint(pickup));
                    rideRequest.setDropOffLocation(GeometryUtils.createPoint(dropoff));
                    rideRequest.setVehicleType(vehicleType);
                    return new FareEstimateDto(vehicleType, strategy.calculateFare(rideRequest));
                })
                .toList();

        log.debug("Fare estimates computed for {} vehicle types", estimates.size());
        return estimates;
    }

    @Override
    public RideDto cancelRide(Long rideId) {
        Rider currentRider = getCurrentRider();
        Ride ride = rideService.getRideById(rideId);

        if (!ride.getRider().equals(currentRider)) {
            log.warn("Rider {} attempted to cancel ride {} owned by rider {}", currentRider.getId(), rideId, ride.getRider().getId());
            throw new RuntimeException("Rider does not Owns This ride");
        }

        if (!ride.getRideStatus().equals(RideStatus.CONFIRMED)) {
            log.warn("Cannot cancel ride {} - invalid status: {}", rideId, ride.getRideStatus());
            throw new RuntimeException("Cannot Cancel Ride " + ride.getRideStatus());
        }

        log.info("Rider {} cancelling rideId: {}", currentRider.getId(), rideId);
        Ride savedRide = rideService.updateRideStatus(ride, RideStatus.CANCELLED);

        Driver driver = ride.getDriver();
        driverService.updateDriverAvailability(driver, true);
        log.info("Ride {} cancelled by rider {}", rideId, currentRider.getId());

        return modelMapper.map(savedRide, RideDto.class);
    }

    @Override
    public DriverDto rateDriver(Long rideId, Double rating) {
        Ride ride = rideService.getRideById(rideId);
        Rider rider = getCurrentRider();

        if (!rider.equals(ride.getRider())) {
            log.warn("Rider {} attempted to rate driver on ride {} owned by rider {}", rider.getId(), rideId, ride.getRider().getId());
            throw new RuntimeException("Cant Rate Driver, Because Rider does not owns this Ride");
        }

        if (!ride.getRideStatus().equals(RideStatus.ENDED)) {
            log.warn("Cannot rate driver - ride {} is not ENDED, status: {}", rideId, ride.getRideStatus());
            throw new RuntimeException("Ride is NOT ENDED hence cannot Rate Driver, STATUS: " + ride.getRideStatus());
        }

        log.info("Rider {} rating driver for rideId: {}, rating: {}", rider.getId(), rideId, rating);
        DriverDto driverDto = ratingService.rateDriver(ride, rating);
        log.info("Driver rated: rideId={}, driverId={}", rideId, driverDto.getId());

        return driverDto;
    }

    @Override
    public RiderDto getMyProfile() {
        Rider currentRider = getCurrentRider();
        log.debug("Fetching profile for riderId: {}", currentRider.getId());
        return modelMapper.map(currentRider, RiderDto.class);
    }

    @Override
    public Page<RideDto> getAllMyRides(PageRequest pageRequest) {
        Rider currentRider = getCurrentRider();
        log.debug("Fetching rides for riderId: {}, page: {}, size: {}", currentRider.getId(), pageRequest.getPageNumber(), pageRequest.getPageSize());
        return rideService.getAllRidesOfRider(currentRider, pageRequest).map(
                ride -> modelMapper.map(ride, RideDto.class));
    }

    @Override
    public RideDto getCurrentRide() {
        Rider rider = getCurrentRider();
        log.debug("Fetching active ride for riderId: {}", rider.getId());
        return modelMapper.map(rideService.getActiveRideOfRider(rider), RideDto.class);
    }

    @Override
    public WalletDto getMyWallet() {
        Rider rider = getCurrentRider();
        log.debug("Fetching wallet for riderId: {}", rider.getId());
        Wallet wallet = walletService.findByUser(rider.getUser());
        WalletDto walletDto = modelMapper.map(wallet, WalletDto.class);
        walletDto.setTransactions(null);
        return walletDto;
    }

    @Override
    public Page<WalletTransactionDto> getWalletTransactions(PageRequest pageRequest) {
        Rider rider = getCurrentRider();
        log.debug("Fetching wallet transactions for riderId: {}, page: {}", rider.getId(), pageRequest.getPageNumber());
        Wallet wallet = walletService.findByUser(rider.getUser());
        return walletService.getWalletTransactions(wallet, pageRequest);
    }

    @Override
    public WalletDto topUpWallet(Double amount) {
        Rider rider = getCurrentRider();
        log.info("Wallet top-up: riderId={}, amount={}", rider.getId(), amount);
        Wallet wallet = walletService.topUpWallet(rider.getUser(), amount);
        log.info("Wallet topped up: riderId={}, amount={}, newBalance={}", rider.getId(), amount, wallet.getBalance());
        WalletDto walletDto = modelMapper.map(wallet, WalletDto.class);
        walletDto.setTransactions(null);
        return walletDto;
    }

    @Override
    public Rider createRider(User mappedUser) {
        log.info("Creating rider profile for userId: {}", mappedUser.getId());
        Rider rider = Rider.builder()
                .user(mappedUser)
                .rating(0.0)
                .build();
        Rider savedRider = riderRepository.save(rider);
        log.info("Rider profile created: riderId={}, userId={}", savedRider.getId(), mappedUser.getId());
        return savedRider;
    }

    @Override
    public Rider getCurrentRider() {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        log.debug("Resolving current rider for userId: {}", user.getId());
        return riderRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Rider Not Associated With User id: " + user.getId()));
    }
}
