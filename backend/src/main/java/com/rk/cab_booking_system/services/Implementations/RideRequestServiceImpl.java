package com.rk.cab_booking_system.services.Implementations;

import com.rk.cab_booking_system.entities.RideRequest;
import com.rk.cab_booking_system.exceptions.ResourceNotFoundException;
import com.rk.cab_booking_system.repositories.RideRequestRepository;
import com.rk.cab_booking_system.services.RideRequestService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class RideRequestServiceImpl implements RideRequestService {

    private final RideRequestRepository rideRequestRepository;

    @Override
    public RideRequest findRideRequestById(Long rideRequestId) {
        log.debug("Fetching ride request by id: {}", rideRequestId);
        return rideRequestRepository.findById(rideRequestId)
                .orElseThrow(() -> new ResourceNotFoundException("RideRequest not found with id" + rideRequestId));
    }

    @Override
    public void update(RideRequest rideRequest) {
        log.debug("Updating ride request id: {}, status: {}", rideRequest.getId(), rideRequest.getRideRequestStatus());
        rideRequestRepository.findById(rideRequest.getId())
                .orElseThrow(() -> new ResourceNotFoundException("RideRequest Not Found with id: " + rideRequest.getId()));
        rideRequestRepository.save(rideRequest);
    }
}
