package com.notification_service.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private JavaMailSender javamailsender;

    public EmailService(JavaMailSender javamailsender) {
        this.javamailsender = javamailsender;
    }

    public void sendEmail(String to,String subject,String message){
        SimpleMailMessage sm=new SimpleMailMessage();

        sm.setTo(to);
        sm.setSubject(subject);
        sm.setText(message);

        javamailsender.send(sm);
    }
}