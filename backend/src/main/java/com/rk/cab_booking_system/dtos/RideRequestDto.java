package com.rk.cab_booking_system.dtos;

import com.rk.cab_booking_system.entities.enums.PaymentMethod;
import com.rk.cab_booking_system.entities.enums.RideRequestStatus;
import com.rk.cab_booking_system.entities.enums.VehicleType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RideRequestDto {

    private Long id;

    @NotNull(message = "Pickup location is required")
    @Valid
    private PointDto pickUpLocation;

    @NotNull(message = "Drop-off location is required")
    @Valid
    private PointDto dropOffLocation;

    @NotNull(message = "Vehicle type is required")
    private VehicleType vehicleType;

    private Double fare;

    private LocalDateTime requestedTime;

    private RiderDto rider;

    @NotNull(message = "Payment method is required")
    private PaymentMethod paymentMethod;

    private RideRequestStatus rideRequestStatus;

}
