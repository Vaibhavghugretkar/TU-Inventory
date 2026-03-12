package com.inventory.service;

import com.inventory.dto.OrderRequest;
import com.inventory.entity.*;
import com.inventory.enums.OrderStatus;
import com.inventory.enums.PaymentStatus;
import com.inventory.enums.Role;
import com.inventory.repository.*;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    public Map<String, Object> createRazorpayOrder() throws RazorpayException {
        User currentUser = getCurrentUser();
        List<CartItem> cartItems = cartItemRepository.findByUser(currentUser);

        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        // Calculate total amount
        BigDecimal totalAmount = BigDecimal.ZERO;
        for (CartItem item : cartItems) {
            // Check stock availability
            if (item.getProduct().getQuantity() < item.getQuantity()) {
                throw new RuntimeException("Insufficient stock for " + item.getProduct().getName());
            }
            BigDecimal price = BigDecimal.valueOf(item.getProduct().getPrice());
            BigDecimal quantity = BigDecimal.valueOf(item.getQuantity());

            totalAmount = totalAmount.add(price.multiply(quantity));        }

        // Create Razorpay order
        RazorpayClient razorpay = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", totalAmount.multiply(new BigDecimal(100)).intValue()); // Amount in paise
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", "order_" + System.currentTimeMillis());

        com.razorpay.Order razorpayOrder = razorpay.orders.create(orderRequest);

        // Create order in database
        Order order = new Order();
        order.setUser(currentUser);
        order.setOrderNumber(generateOrderNumber());
        order.setTotalAmount(totalAmount);
        order.setOrderStatus(OrderStatus.PENDING);
        order.setPaymentStatus(PaymentStatus.PENDING);
        order.setRazorpayOrderId(razorpayOrder.get("id"));

        // Create order items
        List<OrderItem> orderItems = new ArrayList<>();
        for (CartItem cartItem : cartItems) {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(cartItem.getProduct());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(BigDecimal.valueOf((cartItem.getProduct().getPrice())));
            orderItem.setTotalPrice(
                    BigDecimal.valueOf(cartItem.getProduct().getPrice())
                            .multiply(BigDecimal.valueOf(cartItem.getQuantity()))
            );
            orderItems.add(orderItem);
        }
        order.setOrderItems(orderItems);

        orderRepository.save(order);

        // Prepare response
        Map<String, Object> response = new HashMap<>();
        response.put("orderId", razorpayOrder.get("id"));
        response.put("amount", razorpayOrder.get("amount"));
        response.put("currency", razorpayOrder.get("currency"));
        response.put("key", razorpayKeyId);

        return response;
    }

    @Transactional
    public Order verifyPayment(OrderRequest request) throws RazorpayException {
        // Verify signature
        JSONObject options = new JSONObject();
        options.put("razorpay_order_id", request.getRazorpayOrderId());
        options.put("razorpay_payment_id", request.getRazorpayPaymentId());
        options.put("razorpay_signature", request.getRazorpaySignature());

        boolean isValidSignature = Utils.verifyPaymentSignature(options, razorpayKeySecret);

        if (!isValidSignature) {
            throw new RuntimeException("Invalid payment signature");
        }

        // Update order
        Order order = orderRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new RuntimeException("Order not found"));

        order.setRazorpayPaymentId(request.getRazorpayPaymentId());
        order.setRazorpaySignature(request.getRazorpaySignature());
        order.setPaymentStatus(PaymentStatus.PAID);
        order.setOrderStatus(OrderStatus.CONFIRMED);
        order.setPaidAt(LocalDateTime.now());

        // Reduce product quantities
        for (OrderItem item : order.getOrderItems()) {
            Product product = item.getProduct();
            int newQuantity = product.getQuantity() - item.getQuantity();

            if (newQuantity < 0) {
                throw new RuntimeException("Insufficient stock for " + product.getName());
            }

            product.setQuantity(newQuantity);
            productRepository.save(product);
        }

        Order savedOrder = orderRepository.save(order);

        // Clear cart
        cartItemRepository.deleteByUser(order.getUser());

        // Send confirmation email
        emailService.sendOrderConfirmation(
                order.getUser().getEmail(),
                order.getUser().getName(),
                order.getOrderNumber(),
                order.getTotalAmount().toString()
        );

        return savedOrder;
    }

    public List<Order> getMyOrders() {
        User currentUser = getCurrentUser();
        return orderRepository.findByUserOrderByCreatedAtDesc(currentUser);
    }

    public List<Order> getAllOrders() {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.ADMIN) {
            throw new RuntimeException("Only admins can view all orders");
        }

        return orderRepository.findAll();
    }

    public Map<String, Object> getSalesAnalytics() {
        User currentUser = getCurrentUser();
        Map<String, Object> analytics = new HashMap<>();

        if (currentUser.getRole() == Role.ADMIN) {
            // Total orders
            long totalOrders = orderRepository.countPaidOrders();
            analytics.put("totalOrders", totalOrders);

            // Total revenue
            Double revenue = orderRepository.getTotalRevenue();
            analytics.put("totalRevenue", revenue != null ? revenue : 0.0);

            // Top selling products
            List<Map<String, Object>> topProducts = orderItemRepository.getTopSellingProducts();
            analytics.put("topSellingProducts", topProducts);

            // Sales by category
            List<Map<String, Object>> salesByCategory = orderItemRepository.getSalesByCategory();
            analytics.put("salesByCategory", salesByCategory);

        } else if (currentUser.getRole() == Role.MANAGER) {
            // Sales for manager's category
            List<Map<String, Object>> categoryStats = orderItemRepository.getSalesByCategoryForManager(currentUser.getCategoryAssigned());
            analytics.put("categorySales", categoryStats);

            // Calculate total sold for manager's category
            long totalSold = categoryStats.stream()
                    .mapToLong(stat -> ((Number) stat.get("totalSold")).longValue())
                    .sum();
            analytics.put("totalSold", totalSold);
        }

        return analytics;
    }

    private String generateOrderNumber() {
        return "ORD" + System.currentTimeMillis();
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}