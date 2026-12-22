package com.rk.cab_booking_system.services;

import com.rk.cab_booking_system.entities.Payment;
import com.rk.cab_booking_system.entities.Ride;
import com.rk.cab_booking_system.entities.enums.PaymentStatus;

public interface PaymentService {

    void processPayment(Ride ride);

    Payment createNewPayment(Ride ride);

    void updatePaymentStatus(Payment payment, PaymentStatus paymentStatus);

}
