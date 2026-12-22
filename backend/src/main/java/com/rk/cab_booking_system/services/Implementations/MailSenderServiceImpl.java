package com.rk.cab_booking_system.services.Implementations;

import com.rk.cab_booking_system.services.MailSenderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
@Slf4j
public class MailSenderServiceImpl implements MailSenderService {

    private final JavaMailSender javaMailSender;

    @Override
    public void sendEmail(String toMail, String subject, String body) {

        try {
            SimpleMailMessage simpleMailMessage = new SimpleMailMessage();

            simpleMailMessage.setTo(toMail);
            simpleMailMessage.setSubject(subject);
            simpleMailMessage.setText(body);

            javaMailSender.send(simpleMailMessage);
            log.info("Successfully Email Sent");
        } catch (MailException e) {
            log.error("Cannot Send Email, Error: {}", e.getMessage());
        }
    }

    @Override
    public void sendEmail(String[] toMail, String subject, String body) {

        try {
            SimpleMailMessage simpleMailMessage = new SimpleMailMessage();

            simpleMailMessage.setTo("krishnarajput2774@gmail.com");
            simpleMailMessage.setBcc(toMail);
            simpleMailMessage.setSubject(subject);
            simpleMailMessage.setText(body);

            javaMailSender.send(simpleMailMessage);
            log.info("Successfully Email Sent");
        } catch (MailException e) {
            log.error("Cannot Send Email, Error: {}", e.getMessage());
        }


    }
}
