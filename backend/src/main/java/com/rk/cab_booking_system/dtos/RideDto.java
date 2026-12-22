package com.rk.cab_booking_system.dtos;

import com.rk.cab_booking_system.entities.enums.PaymentMethod;
import com.rk.cab_booking_system.entities.enums.RideStatus;
import com.rk.cab_booking_system.entities.enums.VehicleType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RideDto {

    private Long id;

    private PointDto pickUpLocation;

    private PointDto dropOffLocation;

    private LocalDateTime createdTime;    //Driver Accepts the ride

    private RiderDto rider;

    private DriverDto driver;

    private PaymentMethod paymentMethod;

    private RideStatus rideStatus;

    private Double fare;
    private LocalDateTime startedAt; //rides starts
    private LocalDateTime endedAt;

    private VehicleType vehicleType;


    private String otp;

}
