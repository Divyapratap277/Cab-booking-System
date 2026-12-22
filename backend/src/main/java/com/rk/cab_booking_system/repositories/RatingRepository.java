package com.rk.cab_booking_system.repositories;

import com.rk.cab_booking_system.entities.Driver;
import com.rk.cab_booking_system.entities.Rating;
import com.rk.cab_booking_system.entities.Ride;
import com.rk.cab_booking_system.entities.Rider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RatingRepository extends JpaRepository<Rating, Long> {

    List<Rating> findByRider(Rider rider);
    List<Rating> findByDriver(Driver driver);


    Optional<Rating> findByRide(Ride ride);
}
