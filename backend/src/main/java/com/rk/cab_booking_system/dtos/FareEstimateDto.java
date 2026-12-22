package com.rk.cab_booking_system.dtos;

import com.rk.cab_booking_system.entities.enums.VehicleType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FareEstimateDto {

    private VehicleType vehicleType;
    private Double fare;

}
