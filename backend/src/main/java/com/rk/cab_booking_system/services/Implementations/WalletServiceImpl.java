package com.rk.cab_booking_system.services.Implementations;

import com.rk.cab_booking_system.dtos.WalletTransactionDto;
import com.rk.cab_booking_system.entities.Ride;
import com.rk.cab_booking_system.entities.User;
import com.rk.cab_booking_system.entities.Wallet;
import com.rk.cab_booking_system.entities.WalletTransaction;
import com.rk.cab_booking_system.entities.enums.TransactionMethod;
import com.rk.cab_booking_system.entities.enums.TransactionType;
import com.rk.cab_booking_system.exceptions.ResourceNotFoundException;
import com.rk.cab_booking_system.repositories.WalletRepository;
import com.rk.cab_booking_system.repositories.WalletTransactionRepository;
import com.rk.cab_booking_system.services.WalletService;
import com.rk.cab_booking_system.services.WalletTransactionsService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class WalletServiceImpl implements WalletService {

    private final WalletRepository walletRepository;
    private final WalletTransactionRepository walletTransactionRepository;
    private final ModelMapper modelMapper;
    private final WalletTransactionsService walletTransactionsService;

    @Override
    @Transactional
    public Wallet creditMoneyToWallet(User user, Double amount, String transactionId, Ride ride, TransactionMethod transactionMethod) {
        log.info("Crediting wallet: userId={}, amount={}, method={}, transactionId={}", user.getId(), amount, transactionMethod, transactionId);

        Wallet wallet = walletRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Double balanceBefore = wallet.getBalance();
        wallet.setBalance(balanceBefore + amount);

        WalletTransaction walletTransaction = WalletTransaction.builder()
                .transactionId(transactionId)
                .wallet(wallet)
                .ride(ride)
                .transactionType(TransactionType.CREDIT)
                .transactionMethod(transactionMethod)
                .build();

        walletTransactionsService.createWalletTransaction(walletTransaction);

        Wallet savedWallet = walletRepository.save(wallet);
        log.info("Wallet credited: userId={}, amount={}, balance: {} -> {}", user.getId(), amount, balanceBefore, savedWallet.getBalance());
        return savedWallet;
    }

    @Override
    @Transactional
    public Wallet deductMoneyFromWallet(User user, Double amount, String transactionId, Ride ride, TransactionMethod transactionMethod) {
        log.info("Deducting from wallet: userId={}, amount={}, method={}", user.getId(), amount, transactionMethod);

        Wallet wallet = walletRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("User not Found during Money Deduction"));

        WalletTransaction walletTransaction = WalletTransaction.builder()
                .transactionId(transactionId)
                .wallet(wallet)
                .ride(ride)
                .transactionType(TransactionType.DEBIT)
                .transactionMethod(transactionMethod)
                .build();

        walletTransactionsService.createWalletTransaction(walletTransaction);

        Double balanceBefore = wallet.getBalance();
        wallet.setBalance(balanceBefore - amount);
        Wallet savedWallet = walletRepository.save(wallet);
        log.info("Wallet debited: userId={}, amount={}, balance: {} -> {}{}", user.getId(), amount, balanceBefore, savedWallet.getBalance(),
                savedWallet.getBalance() < 0 ? " [NEGATIVE - driver owes platform]" : "");
        return savedWallet;
    }

    @Override
    @Transactional
    public Wallet topUpWallet(User user, Double amount) {
        log.info("Top-up initiated: userId={}, amount={}", user.getId(), amount);
        return creditMoneyToWallet(user, amount, UUID.randomUUID().toString(), null, TransactionMethod.BANKING);
    }

    @Override
    public Page<WalletTransactionDto> getWalletTransactions(Wallet wallet, PageRequest pageRequest) {
        log.debug("Fetching transactions: walletId={}, page={}", wallet.getId(), pageRequest.getPageNumber());
        return walletTransactionRepository.findByWallet(wallet, pageRequest)
                .map(txn -> modelMapper.map(txn, WalletTransactionDto.class));
    }

    @Override
    public Wallet findWalletByID(Long id) {
        log.debug("Looking up wallet by id: {}", id);
        return walletRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found with Id: " + id));
    }

    @Override
    public Wallet createNewWallet(User user) {
        log.info("Creating wallet for userId: {}", user.getId());
        Wallet newWallet = new Wallet();
        newWallet.setUser(user);
        Wallet savedWallet = walletRepository.save(newWallet);
        log.info("Wallet created: walletId={}, userId={}", savedWallet.getId(), user.getId());
        return savedWallet;
    }

    @Override
    public Wallet findByUser(User user) {
        log.debug("Looking up wallet for userId: {}", user.getId());
        return walletRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet Not Found"));
    }
}
