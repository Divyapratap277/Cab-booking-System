package com.rk.cab_booking_system.dtos;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FareEstimateRequestDto {

    @NotNull(message = "Pickup location is required")
    @Valid
    private PointDto pickupLoc;

    @NotNull(message = "Drop-off location is required")
    @Valid
    private PointDto dropoffLoc;
}
