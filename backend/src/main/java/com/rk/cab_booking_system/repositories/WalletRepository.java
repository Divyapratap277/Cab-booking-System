package com.rk.cab_booking_system.repositories;

import com.rk.cab_booking_system.entities.User;
import com.rk.cab_booking_system.entities.Wallet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface WalletRepository extends JpaRepository<Wallet,Long> {


    Optional<Wallet> findByUser(User user);
}
