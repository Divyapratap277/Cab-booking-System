package com.rk.cab_booking_system.services.Implementations;

import com.rk.cab_booking_system.dtos.DriverDto;
import com.rk.cab_booking_system.dtos.RiderDto;
import com.rk.cab_booking_system.entities.Driver;
import com.rk.cab_booking_system.entities.Rating;
import com.rk.cab_booking_system.entities.Ride;
import com.rk.cab_booking_system.entities.Rider;
import com.rk.cab_booking_system.exceptions.ResourceNotFoundException;
import com.rk.cab_booking_system.exceptions.RuntimeConflictException;
import com.rk.cab_booking_system.repositories.DriverRepository;
import com.rk.cab_booking_system.repositories.RatingRepository;
import com.rk.cab_booking_system.repositories.RiderRepository;
import com.rk.cab_booking_system.services.RatingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class RatingServiceImpl implements RatingService {

    private final RatingRepository ratingRepository;
    private final DriverRepository driverRepository;
    private final RiderRepository riderRepository;
    private final ModelMapper modelMapper;

    @Override
    public DriverDto rateDriver(Ride ride, Double rating) {
        log.info("Rating driver: rideId={}, driverId={}, rating={}", ride.getId(), ride.getDriver().getId(), rating);

        Driver driver = ride.getDriver();
        Rating ratingObj = ratingRepository.findByRide(ride)
                .orElseThrow(() -> new ResourceNotFoundException("Rating Not Found With Ride Id " + ride.getId()));

        if (ratingObj.getDriverRating() != null) {
            log.warn("Driver already rated for rideId: {}", ride.getId());
            throw new RuntimeConflictException("Driver has already been Rated");
        }

        ratingObj.setDriverRating(rating);
        ratingRepository.save(ratingObj);

        Double newRatingAvg = ratingRepository.findByDriver(driver)
                .stream()
                .filter(r -> r.getDriverRating() != null)
                .mapToDouble(Rating::getDriverRating)
                .average()
                .orElse(0.0);

        driver.setRating(newRatingAvg);
        Driver savedDriver = driverRepository.save(driver);
        log.info("Driver rating updated: driverId={}, newAverageRating={}", driver.getId(), newRatingAvg);

        return modelMapper.map(driver, DriverDto.class);
    }

    @Override
    public RiderDto rateRider(Ride ride, Double rating) {
        log.info("Rating rider: rideId={}, riderId={}, rating={}", ride.getId(), ride.getRider().getId(), rating);

        Rider rider = ride.getRider();
        Rating ratingObj = ratingRepository.findByRide(ride)
                .orElseThrow(() -> new ResourceNotFoundException("Rating Not Found With Ride Id " + ride.getId()));

        if (ratingObj.getRiderRating() != null) {
            log.warn("Rider already rated for rideId: {}", ride.getId());
            throw new RuntimeConflictException("Raider has already been Rated");
        }

        ratingObj.setRiderRating(rating);
        ratingRepository.save(ratingObj);

        Double newRatingAvg = ratingRepository.findByRider(rider)
                .stream()
                .filter(r -> r.getRiderRating() != null)
                .mapToDouble(Rating::getRiderRating)
                .average()
                .orElse(0.0);

        rider.setRating(newRatingAvg);
        Rider savedRider = riderRepository.save(rider);
        log.info("Rider rating updated: riderId={}, newAverageRating={}", rider.getId(), newRatingAvg);

        return modelMapper.map(savedRider, RiderDto.class);
    }

    @Override
    public void createRating(Ride ride) {
        log.info("Creating rating entry: rideId={}, driverId={}, riderId={}", ride.getId(), ride.getDriver().getId(), ride.getRider().getId());

        Rating rating = Rating.builder()
                .driver(ride.getDriver())
                .rider(ride.getRider())
                .ride(ride)
                .build();

        ratingRepository.save(rating);
        log.debug("Rating entry saved for rideId: {}", ride.getId());
    }
}
