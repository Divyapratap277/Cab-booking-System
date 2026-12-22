package com.rk.cab_booking_system.strategies;


import com.rk.cab_booking_system.entities.enums.PaymentMethod;
import com.rk.cab_booking_system.strategies.impl.CashPaymentStrategy;
import com.rk.cab_booking_system.strategies.impl.WalletPaymentStrategy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentStrategyManager {

    private final CashPaymentStrategy cashPaymentStrategy;
    private final WalletPaymentStrategy walletPaymentStrategy;

    public PaymentStrategy paymentStrategy(PaymentMethod paymentMethod) {
        log.debug("Selecting payment strategy for method: {}", paymentMethod);
        return switch (paymentMethod) {
            case CASH -> cashPaymentStrategy;
            case WALLET -> walletPaymentStrategy;
        };
    }
}
