package com.cart_service.service;

import com.cart_service.dto.AddToCartRequest;
import com.cart_service.entity.Cart;
import com.cart_service.entity.CartItem;
import com.cart_service.repository.CartRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;

@Service
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;

    public CartServiceImpl(CartRepository cartRepository) {
        this.cartRepository = cartRepository;
    }

    @Override
    public Cart addToCart(String uuid, AddToCartRequest request) {

        Cart cart;

        // ==========================================
        // 1. CHECK CART UUID
        // ==========================================

        if (uuid == null || uuid.isEmpty()) {

            uuid = UUID.randomUUID().toString();

            cart = new Cart();

            cart.setUuid(uuid);

        } else {

            Optional<Cart> optionalCart =
                    cartRepository.findByUuid(uuid);

            if (optionalCart.isPresent()) {

                cart = optionalCart.get();

            } else {

                cart = new Cart();

                cart.setUuid(uuid);
            }
        }


        // ==========================================
        // 2. SET USER ID
        // ==========================================

        if (request.getUserId() != null) {

            cart.setUserId(request.getUserId());

        }


        // ==========================================
        // 3. CHECK EXISTING PRODUCT
        // ==========================================

        Optional<CartItem> existingItem =
                cart.getItems()
                        .stream()
                        .filter(item ->
                                item.getProductId()
                                        .equals(request.getProductId()))
                        .findFirst();


        if (existingItem.isPresent()) {

            CartItem item = existingItem.get();

            item.setQuantity(
                    item.getQuantity()
                            + request.getQuantity()
            );

        } else {

            CartItem newItem = new CartItem();

            newItem.setProductId(
                    request.getProductId()
            );

            newItem.setBrandId(
                    request.getBrandId()
            );

            newItem.setQuantity(
                    request.getQuantity()
            );

            newItem.setPrice(
                    request.getPrice()
            );

            newItem.setCart(cart);

            cart.getItems().add(newItem);
        }


        // ==========================================
        // 4. SAVE CART
        // ==========================================

        return cartRepository.save(cart);
    }
}