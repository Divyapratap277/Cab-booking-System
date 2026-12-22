package com.rk.cab_booking_system.repositories;

import com.rk.cab_booking_system.entities.Payment;
import com.rk.cab_booking_system.entities.Ride;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByRide(Ride ride);
}
