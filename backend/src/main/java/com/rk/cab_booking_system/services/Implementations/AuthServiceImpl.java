package com.rk.cab_booking_system.services.Implementations;

import com.rk.cab_booking_system.dtos.*;
import com.rk.cab_booking_system.entities.Driver;
import com.rk.cab_booking_system.entities.User;
import com.rk.cab_booking_system.entities.Vehicle;
import com.rk.cab_booking_system.entities.enums.Role;
import com.rk.cab_booking_system.exceptions.ResourceNotFoundException;
import com.rk.cab_booking_system.exceptions.RuntimeConflictException;
import com.rk.cab_booking_system.repositories.UserRepository;
import com.rk.cab_booking_system.repositories.VehicleRepository;
import com.rk.cab_booking_system.security.JwtService;
import com.rk.cab_booking_system.services.AuthService;
import com.rk.cab_booking_system.services.DriverService;
import com.rk.cab_booking_system.services.RiderService;
import com.rk.cab_booking_system.services.WalletService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final ModelMapper modelMapper;
    private final UserRepository userRepository;
    private final RiderService riderService;
    private final WalletService walletService;
    private final DriverService driverService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final VehicleRepository vehicleRepository;

    @Override
    public String[] login(String name, String password) {
        log.info("Login attempt for email: {}", name);

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(name, password)
        );

        User user = (User) authentication.getPrincipal();
        log.info("Login successful: email={}, userId={}, roles={}", user.getEmail(), user.getId(), user.getRoles());

        String accessToken = jwtService.generateJwtAccessToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);

        return new String[]{accessToken, refreshToken};
    }

    @Transactional
    @Override
    public UserDto signup(SignupDto signupDto) {
        log.info("Signup request for email: {}", signupDto.getEmail());

        User user = userRepository.findByEmail(signupDto.getEmail()).orElse(null);
        if (user != null) {
            log.warn("Signup rejected - email already registered: {}", signupDto.getEmail());
            throw new RuntimeConflictException("User Already exists " + signupDto.getEmail());
        }

        User mappedUser = modelMapper.map(signupDto, User.class);
        mappedUser.setPassword(passwordEncoder.encode(mappedUser.getPassword()));
        mappedUser.setRoles(Set.of(Role.RIDER));
        User savedUser = userRepository.save(mappedUser);
        log.info("New user created: id={}, email={}, name={}", savedUser.getId(), savedUser.getEmail(), savedUser.getName());

        riderService.createRider(savedUser);
        walletService.createNewWallet(savedUser);
        log.debug("Rider profile and wallet initialised for userId: {}", savedUser.getId());

        return modelMapper.map(savedUser, UserDto.class);
    }

    @Override
    public DriverDto onBoardNewDriver(Long userId, VehicleDto vehicleDto) {
        log.info("Onboarding driver for userId: {}", userId);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not Found with Id (Driver needs to be user first)" + userId));

        if (user.getRoles().contains(Role.DRIVER)) {
            log.warn("Driver onboarding rejected - userId {} is already a DRIVER", userId);
            throw new RuntimeConflictException(user.getName() + " with id: " + user.getId() + " is already DRIVER");
        }

        Vehicle vehicle = vehicleRepository.save(Vehicle.builder()
                .vehicleId(vehicleDto.getVehicleId())
                .vehicleType(vehicleDto.getVehicleType())
                .model(vehicleDto.getModel())
                .capacity(vehicleDto.getCapacity())
                .build());
        log.info("Vehicle saved: id={}, type={}, model={}", vehicle.getId(), vehicle.getVehicleType(), vehicle.getModel());

        Driver newDriver = Driver.builder()
                .available(true)
                .rating(0.0)
                .vehicle(vehicle)
                .user(user)
                .build();

        user.getRoles().add(Role.DRIVER);
        userRepository.save(user);

        DriverDto driverDto = modelMapper.map(driverService.createNewDriver(newDriver), DriverDto.class);
        driverDto.setVehicleDto(vehicleDto);
        log.info("Driver onboarding complete: driverId={}, userId={}, vehicleType={}", driverDto.getId(), userId, vehicleDto.getVehicleType());

        return driverDto;
    }

    @Override
    public String refreshToken(String refreshToken) {
        Long userId = jwtService.getUserIdFromToken(refreshToken);
        log.debug("Token refresh request for userId: {}", userId);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not Found With This Refresh Token: " + refreshToken));

        String newAccessToken = jwtService.generateJwtAccessToken(user);
        log.info("Access token refreshed for userId: {}, email: {}", userId, user.getEmail());

        return newAccessToken;
    }
}
