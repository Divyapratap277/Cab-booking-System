package com.rk.cab_booking_system.repositories;

import com.rk.cab_booking_system.entities.Rider;
import com.rk.cab_booking_system.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface RiderRepository extends JpaRepository<Rider,Long> {

    Optional<Rider> findByUser(User user);

    Optional<Rider> findByUser_Email(String email);
}
