package com.rk.cab_booking_system.services;

import com.rk.cab_booking_system.entities.User;
import org.springframework.security.core.userdetails.UserDetailsService;

public interface UserService extends UserDetailsService {

    User findUserById(Long id);

}
