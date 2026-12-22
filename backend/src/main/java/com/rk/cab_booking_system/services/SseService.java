package com.rk.cab_booking_system.services;

import com.rk.cab_booking_system.dtos.RideRequestDto;
import com.rk.cab_booking_system.entities.Driver;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@Slf4j
public class SseService {

    // driverId -> their open SSE connection
    private final Map<Long, SseEmitter> driverEmitters = new ConcurrentHashMap<>();

    public SseEmitter subscribe(Long driverId) {
        SseEmitter emitter = new SseEmitter(Long.MAX_VALUE);
        driverEmitters.put(driverId, emitter);

        emitter.onCompletion(() -> driverEmitters.remove(driverId));
        emitter.onTimeout(() -> driverEmitters.remove(driverId));
        emitter.onError(e -> driverEmitters.remove(driverId));

        log.info("Driver {} subscribed to SSE", driverId);
        return emitter;
    }

    public void notifyDrivers(List<Driver> drivers, RideRequestDto rideRequestDto) {
        drivers.forEach(driver -> {
            SseEmitter emitter = driverEmitters.get(driver.getId());
            if (emitter != null) {
                try {
                    emitter.send(SseEmitter.event()
                            .name("rideRequest")
                            .data(rideRequestDto));
                    log.info("Notified driver {} of ride request", driver.getId());
                } catch (IOException e) {
                    driverEmitters.remove(driver.getId());
                    log.warn("Driver {} SSE connection lost, removed", driver.getId());
                }
            }
        });
    }
}