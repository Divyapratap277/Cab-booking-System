package com.rk.cab_booking_system;

import com.rk.cab_booking_system.services.MailSenderService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class CabBookingApplicationTests {

	@Autowired
	private MailSenderService mailSenderService;


	@Test
	void contextLoads() {

		mailSenderService.sendEmail(
				"2774krishna@gmail.com",
				"This is demo email",
				"This is send using spring boot"
		);

	}

//	@Test
//	void sendMultipleEmail() {
//
//		String[] emails = {"feyefa1371@ahvin.com", "krishnarajput2774@gmail.com","krishnarajput31100@gmail.com"};
//		mailSenderService.sendEmail(
//				emails,
//				"Demo emails",
//				"This demo email send through sb");
//	}

}
