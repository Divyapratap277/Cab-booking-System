package com.rk.cab_booking_system.entities;

import com.rk.cab_booking_system.entities.enums.VehicleType;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String vehicleId;

    @Enumerated(EnumType.STRING)
    private VehicleType vehicleType;

    private String model;

    private Integer capacity;
}
