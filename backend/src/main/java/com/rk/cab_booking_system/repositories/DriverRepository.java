package com.rk.cab_booking_system.repositories;

import com.rk.cab_booking_system.entities.Driver;
import com.rk.cab_booking_system.entities.User;
import org.locationtech.jts.geom.Point;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DriverRepository extends JpaRepository<Driver,Long> {


    //ST_Distance(point1, point2)
    //ST_DWithin(point1, point2, 10000)

    @Query(value = "SELECT d.*, ST_Distance(d.current_location, :pickUpLocation) AS distance " +
            "FROM driver d " +
            "JOIN vehicle v ON d.vehicle_id = v.id " +
            "WHERE d.available = true AND v.vehicle_type = :vehicleType AND " +
            "ST_DWithin(d.current_location, :pickUpLocation, 10000) " +
            "ORDER BY distance " +
            "LIMIT 10", nativeQuery = true)
    List<Driver> findTopTenNearestMatchingDrivers(@Param("pickUpLocation") Point pickUpLocation,
                                                  @Param("vehicleType") String vehicleType);


    @Query(value = "SELECT d.* FROM driver d " +
            "JOIN vehicle v ON d.vehicle_id = v.id " +
            "WHERE d.available = true AND v.vehicle_type = :vehicleType AND " +
            "ST_DWithin(d.current_location, :pickUpLocation, 15000) " +
            "ORDER BY d.rating DESC " +
            "LIMIT 10", nativeQuery = true)
    List<Driver> findTopTenHighRatedMatchingDrivers(@Param("pickUpLocation") Point pickUpLocation,
                                                    @Param("vehicleType") String vehicleType);

    Optional<Driver> findByUser(User user);

    Optional<Driver> findByUser_Email(String email);
}
