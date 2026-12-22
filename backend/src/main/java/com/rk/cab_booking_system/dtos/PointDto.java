package com.rk.cab_booking_system.dtos;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class PointDto {

    @NotNull(message = "Coordinates are required")
    @Size(min = 2, max = 2, message = "Coordinates must have exactly 2 values [longitude, latitude]")
    double[] coordinates;

    String type = "Point";

    public PointDto(double[] coordinates) {
        this.coordinates = coordinates;
    }
}