package com.rk.cab_booking_system.controllers;


import com.rk.cab_booking_system.dtos.DriverDto;
import com.rk.cab_booking_system.dtos.RideDto;
import com.rk.cab_booking_system.dtos.RiderDto;
import com.rk.cab_booking_system.dtos.VehicleDto;
import com.rk.cab_booking_system.services.AdminService;
import com.rk.cab_booking_system.services.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.annotation.Secured;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/admin")
@Secured("ROLE_ADMIN")
public class AdminController {

    private final AdminService adminService;
    private final AuthService authService;

    @PostMapping("/onBoardDriver/{userId}")
    public ResponseEntity<DriverDto> onBoardNewDriver(@PathVariable Long userId,
                                                      @Valid @RequestBody VehicleDto vehicleDto) {
        log.info("Admin onboarding new driver for userId: {}", userId);
        return new ResponseEntity<>(authService.onBoardNewDriver(userId, vehicleDto), HttpStatus.CREATED);
    }

    @GetMapping("/drivers")
    public ResponseEntity<Page<DriverDto>> getAllDrivers(
            @RequestParam(defaultValue = "0") Integer pageNumber,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(defaultValue = "id") String sortBy) {
        log.info("Admin fetching all drivers, page: {}, size: {}", pageNumber, pageSize);
        PageRequest pageRequest = PageRequest.of(pageNumber, pageSize, Sort.by(sortBy));
        return ResponseEntity.ok(adminService.getAllDrivers(pageRequest));
    }

    @GetMapping("/riders")
    public ResponseEntity<Page<RiderDto>> getAllRiders(
            @RequestParam(defaultValue = "0") Integer pageNumber,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(defaultValue = "id") String sortBy) {
        log.info("Admin fetching all riders, page: {}, size: {}", pageNumber, pageSize);
        PageRequest pageRequest = PageRequest.of(pageNumber, pageSize, Sort.by(sortBy));
        return ResponseEntity.ok(adminService.getAllRiders(pageRequest));
    }

    @GetMapping("/rides")
    public ResponseEntity<Page<RideDto>> getAllRides(
            @RequestParam(defaultValue = "0") Integer pageNumber,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(defaultValue = "id") String sortBy) {
        log.info("Admin fetching all rides, page: {}, size: {}", pageNumber, pageSize);
        PageRequest pageRequest = PageRequest.of(pageNumber, pageSize, Sort.by(sortBy));
        return ResponseEntity.ok(adminService.getAllRides(pageRequest));
    }

    @GetMapping("/riders/search")
    public ResponseEntity<RiderDto> searchRider(@RequestParam String email) {
        log.info("Admin searching rider by email: {}", email);
        return ResponseEntity.ok(adminService.searchRider(email));
    }

    @GetMapping("/drivers/search")
    public ResponseEntity<DriverDto> searchDriver(@RequestParam String email) {
        log.info("Admin searching driver by email: {}", email);
        return ResponseEntity.ok(adminService.searchDriver(email));
    }

    @GetMapping("/revenue")
    public ResponseEntity<Double> getRevenue() {
        log.info("Admin fetching platform revenue");
        return ResponseEntity.ok(adminService.calculateRevenue());
    }
}