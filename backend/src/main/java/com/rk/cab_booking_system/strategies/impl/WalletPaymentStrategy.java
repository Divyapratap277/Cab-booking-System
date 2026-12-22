package com.rk.cab_booking_system.strategies.impl;

import com.rk.cab_booking_system.entities.Driver;
import com.rk.cab_booking_system.entities.Payment;
import com.rk.cab_booking_system.entities.Rider;
import com.rk.cab_booking_system.entities.Wallet;
import com.rk.cab_booking_system.entities.enums.PaymentStatus;
import com.rk.cab_booking_system.entities.enums.TransactionMethod;
import com.rk.cab_booking_system.exceptions.InsufficientBalanceException;
import com.rk.cab_booking_system.repositories.PaymentRepository;
import com.rk.cab_booking_system.services.WalletService;
import com.rk.cab_booking_system.strategies.PaymentStrategy;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class WalletPaymentStrategy implements PaymentStrategy {

    private final WalletService walletService;
    private final PaymentRepository paymentRepository;

    @Override
    @Transactional
    public void processPayment(Payment payment) {
        Driver driver = payment.getRide().getDriver();
        Rider rider = payment.getRide().getRider();
        Double driversCut = payment.getAmount() * (1 - PLATFORM_COMMISSION);

        log.info("Wallet payment: rideId={}, riderId={}, driverId={}, totalFare={}, driversCut={}, platformCommission={}",
                payment.getRide().getId(), rider.getId(), driver.getId(),
                payment.getAmount(), driversCut, payment.getAmount() * PLATFORM_COMMISSION);

        Wallet riderWallet = walletService.findByUser(rider.getUser());
        if (riderWallet.getBalance() < payment.getAmount()) {
            log.warn("Insufficient balance for wallet payment: riderId={}, balance={}, required={}",
                    rider.getId(), riderWallet.getBalance(), payment.getAmount());
            throw new InsufficientBalanceException("Insufficient funds. Wallet balance: " + riderWallet.getBalance() + ", Required amount: " + payment.getAmount());
        }

        walletService.deductMoneyFromWallet(
                rider.getUser(),
                payment.getAmount(),
                null,
                payment.getRide(),
                TransactionMethod.RIDE);
        log.debug("Wallet debited: riderId={}, amount={}", rider.getId(), payment.getAmount());

        walletService.creditMoneyToWallet(
                driver.getUser(),
                driversCut,
                null,
                payment.getRide(),
                TransactionMethod.RIDE);
        log.debug("Wallet credited: driverId={}, amount={}", driver.getId(), driversCut);

        payment.setPaymentStatus(PaymentStatus.CONFIRMED);
        paymentRepository.save(payment);

        log.info("Wallet payment confirmed: paymentId={}, rideId={}", payment.getId(), payment.getRide().getId());
    }
}
