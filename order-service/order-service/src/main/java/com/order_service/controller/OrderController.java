package com.order_service.controller;

import com.order_service.entity.Order;
import com.order_service.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }


    // ==========================================
    // PLACE ORDER
    // ==========================================

    @PostMapping("/place")
    public ResponseEntity<?> addToCart(
            @RequestHeader(value = "X-CART-ID") String uuid
    ) {

        Order order = orderService.placeOrder(uuid);

        return ResponseEntity.ok(
                Map.of(
                        "message", "Order placed successfully",
                        "orderId", order.getId(),
                        "totalAmount", order.getTotalAmount()
                )
        );
    }


    // ==========================================
    // UPDATE ORDER STATUS
    // ==========================================

    @PutMapping("/{orderId}")
    public ResponseEntity<Boolean> updateOrderStatus(
            @PathVariable long orderId
    ) {

        boolean status =
                orderService.markOrderStatus(orderId);

        return ResponseEntity.ok(status);
    }


    // ==========================================
    // GET USER ORDERS
    // ==========================================

    @GetMapping("/my-orders")
    public ResponseEntity<List<Order>> getMyOrders(
            @RequestParam Long userId
    ) {

        List<Order> orders =
                orderService.getUserOrders(userId);

        return ResponseEntity.ok(orders);
    }

}