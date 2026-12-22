package com.rk.cab_booking_system.services;

import com.rk.cab_booking_system.dtos.WalletTransactionDto;
import com.rk.cab_booking_system.entities.Ride;
import com.rk.cab_booking_system.entities.User;
import com.rk.cab_booking_system.entities.Wallet;
import com.rk.cab_booking_system.entities.enums.TransactionMethod;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

public interface WalletService {

    Wallet creditMoneyToWallet(User user,
                               Double amount,
                               String transactionId,
                               Ride ride,
                               TransactionMethod transactionMethod);

    Wallet deductMoneyFromWallet(User user,
                                 Double amount,
                                 String transactionId,
                                 Ride ride,
                                 TransactionMethod transactionMethod);


    Wallet findWalletByID(Long id);

    Wallet createNewWallet(User user);

    Wallet findByUser(User user);

    Wallet topUpWallet(User user, Double amount);

    Page<WalletTransactionDto> getWalletTransactions(Wallet wallet, PageRequest pageRequest);

}
