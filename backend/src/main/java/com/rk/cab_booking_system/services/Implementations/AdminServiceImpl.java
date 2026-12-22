package com.rk.cab_booking_system.services.Implementations;

import com.rk.cab_booking_system.dtos.DriverDto;
import com.rk.cab_booking_system.dtos.RideDto;
import com.rk.cab_booking_system.dtos.RiderDto;
import com.rk.cab_booking_system.entities.Driver;
import com.rk.cab_booking_system.entities.Rider;
import com.rk.cab_booking_system.entities.enums.RideStatus;
import com.rk.cab_booking_system.exceptions.ResourceNotFoundException;
import com.rk.cab_booking_system.repositories.DriverRepository;
import com.rk.cab_booking_system.repositories.RideRepository;
import com.rk.cab_booking_system.repositories.RiderRepository;
import com.rk.cab_booking_system.services.AdminService;
import com.rk.cab_booking_system.strategies.PaymentStrategy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminServiceImpl implements AdminService {

    private final RiderRepository riderRepository;
    private final DriverRepository driverRepository;
    private final RideRepository rideRepository;
    private final ModelMapper modelMapper;

    @Override
    public Page<DriverDto> getAllDrivers(PageRequest pageRequest) {
        log.debug("Fetching drivers: page={}, size={}", pageRequest.getPageNumber(), pageRequest.getPageSize());
        Page<DriverDto> result = driverRepository
                .findAll(pageRequest)
                .map(element -> modelMapper.map(element, DriverDto.class));
        log.debug("Found {} drivers (total: {})", result.getNumberOfElements(), result.getTotalElements());
        return result;
    }

    @Override
    public Page<RiderDto> getAllRiders(PageRequest pageRequest) {
        log.debug("Fetching riders: page={}, size={}", pageRequest.getPageNumber(), pageRequest.getPageSize());
        Page<RiderDto> result = riderRepository
                .findAll(pageRequest)
                .map(element -> modelMapper.map(element, RiderDto.class));
        log.debug("Found {} riders (total: {})", result.getNumberOfElements(), result.getTotalElements());
        return result;
    }

    @Override
    public Page<RideDto> getAllRides(PageRequest pageRequest) {
        log.debug("Fetching rides: page={}, size={}", pageRequest.getPageNumber(), pageRequest.getPageSize());
        Page<RideDto> result = rideRepository
                .findAll(pageRequest)
                .map(element -> modelMapper.map(element, RideDto.class));
        log.debug("Found {} rides (total: {})", result.getNumberOfElements(), result.getTotalElements());
        return result;
    }

    @Override
    public RiderDto searchRider(String email) {
        log.info("Searching for rider with email: {}", email);
        Rider rider = riderRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResourceNotFoundException(email + " Not Found"));
        log.info("Rider found: id={}, email={}", rider.getId(), email);
        return modelMapper.map(rider, RiderDto.class);
    }

    @Override
    public DriverDto searchDriver(String email) {
        log.info("Searching for driver with email: {}", email);
        Driver driver = driverRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResourceNotFoundException(email + " Not Found"));
        log.info("Driver found: id={}, email={}", driver.getId(), email);
        return modelMapper.map(driver, DriverDto.class);
    }

    @Override
    public Double calculateRevenue() {
        log.info("Calculating platform revenue");
        Double totalFare = rideRepository.findTotalFareByStatus(RideStatus.ENDED);
        Double revenue = totalFare == null ? 0.0 : totalFare * PaymentStrategy.PLATFORM_COMMISSION;
        log.info("Revenue calculated: totalCompletedFare={}, commissionRate={}, platformRevenue={}", totalFare, PaymentStrategy.PLATFORM_COMMISSION, revenue);
        return revenue;
    }
}
