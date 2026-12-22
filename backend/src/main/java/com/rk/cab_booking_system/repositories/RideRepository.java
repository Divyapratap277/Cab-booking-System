package com.rk.cab_booking_system.repositories;

import com.rk.cab_booking_system.entities.Driver;
import com.rk.cab_booking_system.entities.Ride;
import com.rk.cab_booking_system.entities.Rider;
import com.rk.cab_booking_system.entities.enums.RideStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RideRepository extends JpaRepository<Ride, Long> {

    Page<Ride> findByRider(Rider rider, Pageable pageable);

    Page<Ride> findByDriver(Driver driver, Pageable pageable);

    Optional<Ride> findByRiderAndRideStatusIn(Rider rider, List<RideStatus> statuses);

    Optional<Ride> findByDriverAndRideStatusIn(Driver driver, List<RideStatus> statuses);

    @Query("SELECT SUM(r.fare) FROM Ride r WHERE r.rideStatus = :rideStatus")
    Double findTotalFareByStatus(@Param("rideStatus") RideStatus rideStatus);

}
