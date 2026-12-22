package com.rk.cab_booking_system.services;

public interface MailSenderService {

    void sendEmail(String toMail, String subject, String body);

    void sendEmail(String toMail[], String subject, String body);

}
