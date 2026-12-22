package com.rk.cab_booking_system.strategies;


import com.rk.cab_booking_system.strategies.impl.DriverMatchingHighestRatedDriverStrategy;
import com.rk.cab_booking_system.strategies.impl.DriverMatchingNearestDriverStrategy;
import com.rk.cab_booking_system.strategies.impl.RideFareDefaultFareCalculationStrategy;
import com.rk.cab_booking_system.strategies.impl.RideFareSurgeCalculationFareStrategy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.time.LocalTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class RideStrategyManager {

    private final DriverMatchingHighestRatedDriverStrategy driverMatchingHighestRatedDriverStrategy;
    private final DriverMatchingNearestDriverStrategy driverMatchingNearestDriverStrategy;
    private final RideFareSurgeCalculationFareStrategy rideFareSurgeCalculationFareStrategy;
    private final RideFareDefaultFareCalculationStrategy rideFareDefaultFareCalculationStrategy;

    public DriverMatchStrategy driverMatchStrategy(double riderRating) {
        if (riderRating > 4.2) {
            log.info("Driver match strategy: HIGHEST_RATED (riderRating={} > 4.2)", riderRating);
            return driverMatchingHighestRatedDriverStrategy;
        } else {
            log.info("Driver match strategy: NEAREST (riderRating={} <= 4.2)", riderRating);
            return driverMatchingNearestDriverStrategy;
        }
    }

    public RideFareCalculationStrategy rideFareCalculationStrategy() {
        LocalTime surgeStartTime = LocalTime.of(18, 0);
        LocalTime surgeEndTime = LocalTime.of(21, 0);
        LocalTime currentTime = LocalTime.now();

        if (currentTime.isAfter(surgeStartTime) && currentTime.isBefore(surgeEndTime)) {
            log.info("Fare strategy: SURGE (currentTime={}, surgeWindow=18:00-21:00)", currentTime);
            return rideFareSurgeCalculationFareStrategy;
        } else {
            log.info("Fare strategy: DEFAULT (currentTime={}, outside surgeWindow=18:00-21:00)", currentTime);
            return rideFareDefaultFareCalculationStrategy;
        }
    }
}
