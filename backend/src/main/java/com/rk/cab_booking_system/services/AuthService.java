package com.rk.cab_booking_system.services;

import com.rk.cab_booking_system.dtos.*;

public interface AuthService {

    String[] login( String name, String password);

    UserDto signup(SignupDto signupDto);

    DriverDto onBoardNewDriver(Long userId, VehicleDto vehicleDto);

    String refreshToken(String refreshToken);

}
