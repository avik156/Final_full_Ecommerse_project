package com.payment_sevice.controller;

import com.payment_sevice.dto.OrderEvent;
import com.payment_sevice.kafka.OrderProducer;
import com.payment_sevice.service.PaymentService;
import com.stripe.model.checkout.Session;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.view.RedirectView;

@RestController
@RequestMapping("/api/v1/payment")
public class PaymentController {

    private final PaymentService paymentService;
    private final OrderProducer orderProducer;


    public PaymentController(
            PaymentService paymentService,
            OrderProducer orderProducer
    ) {

        this.paymentService = paymentService;
        this.orderProducer = orderProducer;
    }


    // =====================================================
    // CREATE STRIPE CHECKOUT
    // =====================================================

    @PostMapping("/checkout/{orderId}")
    public String createPaymentSession(
            @PathVariable Long orderId
    ) {

        System.out.println(
                "Creating Stripe checkout for Order: "
                        + orderId
        );


        Session session =
                paymentService.createCheckoutSession(
                        orderId,
                        80000L
                );


        System.out.println(
                "Stripe Checkout URL: "
                        + session.getUrl()
        );


        return session.getUrl();
    }


    // =====================================================
    // PAYMENT SUCCESS
    // =====================================================

    @GetMapping("/success")
    public RedirectView paymentSuccess(@RequestParam Long orderId) {

        System.out.println(
                "Payment successful for Order: " + orderId
        );

        // -----------------------------------------
        // UPDATE ORDER STATUS
        // -----------------------------------------

        boolean status =
                paymentService.markOrderAsPaid(orderId);

        if (!status) {

            System.out.println(
                    "Failed to update order status for Order: "
                            + orderId
            );

            return new RedirectView(
                    "http://localhost:4200/orders?payment=failed&orderId="
                            + orderId
            );
        }


        // -----------------------------------------
        // CREATE KAFKA EVENT
        // -----------------------------------------

        OrderEvent event = new OrderEvent();

        event.setOrderId(orderId);

        event.setEmail("avikjana055@gmail.com");

        event.setStatus("SUCCESS");


        // -----------------------------------------
        // SEND KAFKA EVENT
        // -----------------------------------------

        orderProducer.sendOrderEvent(event);


        System.out.println(
                "Order event sent to Kafka for Order: "
                        + orderId
        );


        // -----------------------------------------
        // REDIRECT TO ANGULAR
        // -----------------------------------------

        return new RedirectView(
                "http://localhost:4200/orders"
                        + "?payment=success"
                        + "&orderId="
                        + orderId
        );
    }

    // =====================================================
    // PAYMENT CANCEL
    // =====================================================

    @GetMapping("/cancel")
    public RedirectView paymentCancel(
            @RequestParam(required = false) Long orderId
    ) {

        System.out.println(
                "Stripe payment cancelled"
        );


        String angularUrl =
                "http://localhost:4200/orders"
                        + "?payment=cancelled";


        return new RedirectView(
                angularUrl
        );
    }
}