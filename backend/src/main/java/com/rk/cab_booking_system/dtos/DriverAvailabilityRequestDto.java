package com.rk.cab_booking_system.dtos;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class DriverAvailabilityRequestDto {

    @NotNull(message = "Available status is required")
    private Boolean available;

    @Valid
    private PointDto location;
}
