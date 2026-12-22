package com.rk.cab_booking_system.services;

import com.rk.cab_booking_system.dtos.DriverDto;
import com.rk.cab_booking_system.dtos.RideDto;
import com.rk.cab_booking_system.dtos.RiderDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

public interface AdminService {

    Page<DriverDto> getAllDrivers(PageRequest pageRequest);
    Page<RiderDto> getAllRiders(PageRequest pageRequest);

    Page<RideDto> getAllRides(PageRequest pageRequest);

    RiderDto searchRider(String email);

    DriverDto searchDriver(String email);



    Double  calculateRevenue();

}
