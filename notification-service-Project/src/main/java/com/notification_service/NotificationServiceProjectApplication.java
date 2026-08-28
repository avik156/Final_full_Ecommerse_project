package com.notification_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.kafka.annotation.EnableKafka;

@SpringBootApplication
@EnableKafka
public class NotificationServiceProjectApplication {

	public static void main(String[] args) {
		SpringApplication.run(NotificationServiceProjectApplication.class, args);
	}

}
