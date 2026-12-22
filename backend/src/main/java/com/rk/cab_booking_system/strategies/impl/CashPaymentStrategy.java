package com.rk.cab_booking_system.strategies.impl;

import com.rk.cab_booking_system.entities.Driver;
import com.rk.cab_booking_system.entities.Payment;
import com.rk.cab_booking_system.entities.enums.PaymentStatus;
import com.rk.cab_booking_system.entities.enums.TransactionMethod;
import com.rk.cab_booking_system.repositories.PaymentRepository;
import com.rk.cab_booking_system.services.WalletService;
import com.rk.cab_booking_system.strategies.PaymentStrategy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class CashPaymentStrategy implements PaymentStrategy {

    private final WalletService walletService;
    private final PaymentRepository paymentRepository;

    @Override
    public void processPayment(Payment payment) {
        Driver driver = payment.getRide().getDriver();
        Double platformCommission = payment.getAmount() * PLATFORM_COMMISSION;

        log.info("Cash payment: rideId={}, driverId={}, totalFare={}, platformCommission={}",
                payment.getRide().getId(), driver.getId(), payment.getAmount(), platformCommission);

        walletService.deductMoneyFromWallet(
                driver.getUser(),
                platformCommission,
                null,
                payment.getRide(),
                TransactionMethod.RIDE);

        payment.setPaymentStatus(PaymentStatus.CONFIRMED);
        paymentRepository.save(payment);

        log.info("Cash payment confirmed: paymentId={}, rideId={}, commissionDeducted={} from driverId={}",
                payment.getId(), payment.getRide().getId(), platformCommission, driver.getId());
    }
}
