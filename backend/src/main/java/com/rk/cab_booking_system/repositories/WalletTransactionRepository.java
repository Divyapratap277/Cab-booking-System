package com.rk.cab_booking_system.repositories;

import com.rk.cab_booking_system.entities.Wallet;
import com.rk.cab_booking_system.entities.WalletTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface WalletTransactionRepository extends JpaRepository<WalletTransaction, Long> {

    Page<WalletTransaction> findByWallet(Wallet wallet, Pageable pageable);

}
