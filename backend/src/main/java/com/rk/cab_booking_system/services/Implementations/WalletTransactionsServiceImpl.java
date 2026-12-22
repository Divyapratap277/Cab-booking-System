package com.rk.cab_booking_system.services.Implementations;

import com.rk.cab_booking_system.entities.WalletTransaction;
import com.rk.cab_booking_system.repositories.WalletTransactionRepository;
import com.rk.cab_booking_system.services.WalletTransactionsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class WalletTransactionsServiceImpl implements WalletTransactionsService {

    private final WalletTransactionRepository walletTransactionRepository;
    private final ModelMapper modelMapper;

    @Override
    public void createWalletTransaction(WalletTransaction walletTransaction) {
        log.debug("Saving wallet transaction: type={}, method={}, transactionId={}",
                walletTransaction.getTransactionType(),
                walletTransaction.getTransactionMethod(),
                walletTransaction.getTransactionId());
        walletTransactionRepository.save(walletTransaction);
    }
}
