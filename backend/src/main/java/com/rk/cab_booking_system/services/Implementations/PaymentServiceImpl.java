package com.rk.cab_booking_system.services.Implementations;

import com.rk.cab_booking_system.entities.Payment;
import com.rk.cab_booking_system.entities.Ride;
import com.rk.cab_booking_system.entities.enums.PaymentStatus;
import com.rk.cab_booking_system.exceptions.ResourceNotFoundException;
import com.rk.cab_booking_system.repositories.PaymentRepository;
import com.rk.cab_booking_system.services.PaymentService;
import com.rk.cab_booking_system.strategies.PaymentStrategyManager;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final PaymentStrategyManager paymentStrategyManager;

    @Override
    public void processPayment(Ride ride) {
        log.info("Processing payment for rideId: {}, method: {}, fare: {}", ride.getId(), ride.getPaymentMethod(), ride.getFare());

        Payment payment = paymentRepository.findByRide(ride)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for Ride with id: " + ride.getId()));

        paymentStrategyManager.paymentStrategy(payment.getPaymentMethod()).processPayment(payment);
        log.info("Payment processed: paymentId={}, rideId={}, method={}, amount={}", payment.getId(), ride.getId(), payment.getPaymentMethod(), payment.getAmount());
    }

    @Override
    public Payment createNewPayment(Ride ride) {
        log.info("Creating payment record: rideId={}, method={}, amount={}", ride.getId(), ride.getPaymentMethod(), ride.getFare());

        Payment payment = Payment.builder()
                .ride(ride)
                .paymentMethod(ride.getPaymentMethod())
                .paymentStatus(PaymentStatus.PENDING)
                .amount(ride.getFare())
                .build();

        Payment savedPayment = paymentRepository.save(payment);
        log.info("Payment record created: paymentId={}, rideId={}, status=PENDING, amount={}", savedPayment.getId(), ride.getId(), savedPayment.getAmount());
        return savedPayment;
    }

    @Override
    public void updatePaymentStatus(Payment payment, PaymentStatus paymentStatus) {
        log.info("Payment {} status: {} -> {}", payment.getId(), payment.getPaymentStatus(), paymentStatus);
        payment.setPaymentStatus(paymentStatus);
        paymentRepository.save(payment);
    }
}
