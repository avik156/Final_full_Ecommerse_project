package com.payment_sevice.service;

import com.payment_sevice.client.OrderClient;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import org.springframework.stereotype.Service;

@Service
public class PaymentService {

    private final OrderClient orderClient;

    public PaymentService(OrderClient orderClient) {
        this.orderClient = orderClient;
    }

    public Session createCheckoutSession(Long orderId, Long amount) {

        SessionCreateParams params =
                SessionCreateParams.builder()

                        .setMode(
                                SessionCreateParams.Mode.PAYMENT
                        )

                        .setSuccessUrl(
                                "http://localhost:8085/api/v1/payment/success?orderId="
                                        + orderId
                        )

                        .setCancelUrl(
                                "http://localhost:8085/api/v1/payment/cancel?orderId="
                                        + orderId
                        )

                        .addLineItem(
                                SessionCreateParams.LineItem.builder()

                                        .setQuantity(1L)

                                        .setPriceData(
                                                SessionCreateParams.LineItem.PriceData.builder()

                                                        .setCurrency("INR")

                                                        .setUnitAmount(
                                                                amount * 100
                                                        )

                                                        .setProductData(
                                                                SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                                        .setName(
                                                                                "Order #" + orderId
                                                                        )
                                                                        .build()
                                                        )

                                                        .build()
                                        )

                                        .build()
                        )

                        .build();

        try {

            return Session.create(params);

        } catch (Exception e) {

            throw new RuntimeException(
                    "Error Creating Stripe Session",
                    e
            );
        }
    }


    public boolean markOrderAsPaid(Long orderId) {

        boolean status =
                orderClient.updateOrderStatus(orderId);

        return status;
    }
}