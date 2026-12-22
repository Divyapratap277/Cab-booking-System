package com.rk.cab_booking_system.dtos;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DriverDto {

    private Long id;

    private UserDto user;

    private Double rating;

    private Boolean available;

    private VehicleDto vehicleDto;

}
