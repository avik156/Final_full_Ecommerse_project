package com.order_service.service;

import com.order_service.Repository.OrderRepository;
import com.order_service.client.CartFeignClient;

import com.order_service.dto.CartDto;
import com.order_service.dto.CartItemDto;
import com.order_service.entity.Order;
import com.order_service.entity.OrderItem;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final CartFeignClient cartFeignClient;
    private final OrderRepository orderRepository;

    public OrderService(CartFeignClient cartFeignClient,
                        OrderRepository orderRepository) {
        this.cartFeignClient = cartFeignClient;
        this.orderRepository = orderRepository;
    }


    public Order placeOrder(String uuid) {

        CartDto cart = cartFeignClient.getCart(uuid);

        if (cart == null || cart.getItems().isEmpty()) {
            throw new RuntimeException("cart is empty");
        }

        Order order = new Order();

        order.setCartUuid(cart.getUuid());
        order.setUserId(cart.getUserId());
        order.setStatus("CREATED");

        BigDecimal total = BigDecimal.ZERO;

        for (CartItemDto cartItem : cart.getItems()) {

            OrderItem orderItem = new OrderItem();

            orderItem.setProductId(cartItem.getProductId());
            orderItem.setBrandId(cartItem.getBrandId());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(cartItem.getPrice());

            orderItem.setOrder(order);

            order.getItems().add(orderItem);

            total = total.add(
                    cartItem.getPrice()
                            .multiply(
                                    BigDecimal.valueOf(cartItem.getQuantity())
                            )
            );
        }

        order.setTotalAmount(total);

        Order savedOrder = orderRepository.save(order);

        cartFeignClient.clearCart(uuid);

        return savedOrder;
    }

    public boolean markOrderStatus(long orderId) {

        Order order = orderRepository.findById(orderId).get();
        order.setStatus("Completed");
        Order saveOrder = orderRepository.save(order);
        if(order.getStatus().equals("Completed")){
            return true;
        }
        return false;
    }

    public List<Order> getUserOrders(Long userId) {

        return orderRepository.findByUserId(userId);

    }
}
