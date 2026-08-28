package com.notification_service.service;

import com.notification_service.dto.OrderEvent;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    private final EmailService emailService;

    public NotificationService(EmailService emailService) {
        this.emailService = emailService;
    }

    @KafkaListener(
            topics = "order-events",
            groupId = "notification-group"
    )
    public void consume(OrderEvent orderEvent) {

        System.out.println(
                "Order event received. Order ID: "
                        + orderEvent.getOrderId()
                        + ", Email: "
                        + orderEvent.getEmail()
                        + ", Status: "
                        + orderEvent.getStatus()
        );

        // Only send email after successful payment
        if ("SUCCESS".equalsIgnoreCase(orderEvent.getStatus())) {

            String subject =
                    "ShopEase - Payment Successful 🎉";

            String message =
                    "Hello,\n\n" +

                            "Your payment was successful! 🎉\n\n" +

                            "Order ID : #" +
                            orderEvent.getOrderId() +
                            "\n" +

                            "Payment Status : PAID\n\n" +

                            "Your order has been confirmed successfully.\n\n" +

                            "Thank you for shopping with ShopEase! ❤️\n\n" +

                            "Regards,\n" +
                            "ShopEase Team";

            emailService.sendEmail(
                    orderEvent.getEmail(),
                    subject,
                    message
            );

            System.out.println(
                    "Confirmation email sent for Order #"
                            + orderEvent.getOrderId()
            );

        } else {

            System.out.println(
                    "Payment not successful. Email not sent for Order #"
                            + orderEvent.getOrderId()
            );
        }
    }
}