package com.inventory.service;

import com.inventory.dto.CartItemRequest;
import com.inventory.entity.CartItem;
import com.inventory.entity.Product;
import com.inventory.entity.User;
import com.inventory.repository.CartItemRepository;
import com.inventory.repository.ProductRepository;
import com.inventory.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CartService {

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    public List<CartItem> getCartItems() {
        User currentUser = getCurrentUser();
        return cartItemRepository.findByUser(currentUser);
    }

    public CartItem addToCart(CartItemRequest request) {
        User currentUser = getCurrentUser();
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        // Check stock availability
        if (product.getQuantity() < request.getQuantity()) {
            throw new RuntimeException("Insufficient stock. Only " + product.getQuantity() + " items available");
        }

        // Check if item already in cart
        return cartItemRepository.findByUserAndProduct(currentUser, product)
                .map(existingItem -> {
                    int newQuantity = existingItem.getQuantity() + request.getQuantity();
                    if (newQuantity > product.getQuantity()) {
                        throw new RuntimeException("Cannot add more items. Only " + product.getQuantity() + " items available");
                    }
                    existingItem.setQuantity(newQuantity);
                    return cartItemRepository.save(existingItem);
                })
                .orElseGet(() -> {
                    CartItem newItem = new CartItem();
                    newItem.setUser(currentUser);
                    newItem.setProduct(product);
                    newItem.setQuantity(request.getQuantity());
                    return cartItemRepository.save(newItem);
                });
    }

    public CartItem updateCartItem(Long cartItemId, Integer quantity) {
        User currentUser = getCurrentUser();
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        if (!cartItem.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("Unauthorized access to cart item");
        }

        if (quantity <= 0) {
            cartItemRepository.delete(cartItem);
            return null;
        }

        if (quantity > cartItem.getProduct().getQuantity()) {
            throw new RuntimeException("Insufficient stock. Only " + cartItem.getProduct().getQuantity() + " items available");
        }

        cartItem.setQuantity(quantity);
        return cartItemRepository.save(cartItem);
    }

    public void removeFromCart(Long cartItemId) {
        User currentUser = getCurrentUser();
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        if (!cartItem.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("Unauthorized access to cart item");
        }

        cartItemRepository.delete(cartItem);
    }

    @Transactional
    public void clearCart() {
        User currentUser = getCurrentUser();
        cartItemRepository.deleteByUser(currentUser);
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}