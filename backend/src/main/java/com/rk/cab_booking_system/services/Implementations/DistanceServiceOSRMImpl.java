package com.rk.cab_booking_system.services.Implementations;

import com.rk.cab_booking_system.services.DistanceService;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.locationtech.jts.geom.Point;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;

@Service
@Slf4j
public class DistanceServiceOSRMImpl implements DistanceService {

    private static final String OSRM_API_BASE_URL = "http://router.project-osrm.org/route/v1/driving/";

    @Override
    public double calculateDistance(Point src, Point des) {
        log.debug("Calculating road distance: src=[{},{}], dest=[{},{}]", src.getX(), src.getY(), des.getX(), des.getY());

        String uri = src.getX() + "," + src.getY() + ";" + des.getX() + "," + des.getY();

        try {
            OSRMResponseDto responseDto = RestClient.builder()
                    .baseUrl(OSRM_API_BASE_URL)
                    .build()
                    .get()
                    .uri(uri)
                    .retrieve()
                    .body(OSRMResponseDto.class);

            double distanceKm = responseDto.getRoutes().get(0).getDistance() / 1000;
            log.debug("OSRM distance result: {} km for route {}", distanceKm, uri);
            return distanceKm;

        } catch (Exception e) {
            log.error("OSRM API error for route {}: {}", uri, e.getMessage());
            throw new RuntimeException("Error Getting data from OSRM" + e.getMessage());
        }
    }
}

@Data
class OSRMResponseDto {
    private List<OSRMRoute> routes;
}

@Data
class OSRMRoute {
    private double distance;
}
