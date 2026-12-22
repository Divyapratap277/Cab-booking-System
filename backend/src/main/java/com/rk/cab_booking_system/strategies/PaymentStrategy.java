package com.rk.cab_booking_system.strategies;

import com.rk.cab_booking_system.entities.Payment;

public interface PaymentStrategy {

    Double PLATFORM_COMMISSION = 0.3;

    void processPayment(Payment payment);

}
