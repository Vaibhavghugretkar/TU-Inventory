package com.inventory.service;

import com.inventory.entity.Product;
import com.inventory.entity.User;
import com.inventory.enums.Category;
import com.inventory.enums.Role;
import com.inventory.repository.OrderItemRepository;
import com.inventory.repository.OrderRepository;
import com.inventory.repository.ProductRepository;
import com.inventory.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    public Map<String, Object> getDashboardAnalytics() {
        User currentUser = getCurrentUser();
        Map<String, Object> analytics = new HashMap<>();

        List<Product> products;

        // Get products based on role
        if (currentUser.getRole() == Role.ADMIN) {
            products = productRepository.findAll();
        } else if (currentUser.getRole() == Role.MANAGER) {
            // Check if manager has a category assigned
            if (currentUser.getCategoryAssigned() == null) {
                products = new ArrayList<>();
            } else {
                products = productRepository.findByCategory(currentUser.getCategoryAssigned());
            }
        } else {
            products = productRepository.findAll();
        }

        // Total products
        analytics.put("totalProducts", products.size());

        // Total inventory value
        BigDecimal totalValue = products.stream()
                .map(p -> p.getPrice()
                        .multiply(BigDecimal.valueOf(p.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        analytics.put("totalInventoryValue", totalValue);

        // Total quantity
        int totalQuantity = products.stream()
                .mapToInt(Product::getQuantity)
                .sum();
        analytics.put("totalQuantity", totalQuantity);

        // Low stock products
        long lowStockCount = products.stream()
                .filter(p -> p.getQuantity() < 20)
                .count();
        analytics.put("lowStockCount", lowStockCount);

        // Stock status distribution
        Map<String, Long> stockStatus = new HashMap<>();
        long inStock = products.stream().filter(p -> p.getQuantity() >= 50).count();
        long lowStock = products.stream().filter(p -> p.getQuantity() >= 20 && p.getQuantity() < 50).count();
        long outOfStock = products.stream().filter(p -> p.getQuantity() < 20).count();

        stockStatus.put("In Stock", inStock);
        stockStatus.put("Low Stock", lowStock);
        stockStatus.put("Critical", outOfStock);
        analytics.put("stockStatus", stockStatus);

        // Sales statistics
        if (currentUser.getRole() == Role.ADMIN) {
            long totalOrders = orderRepository.countPaidOrders();
            analytics.put("totalOrders", totalOrders);

            Double totalRevenue = orderRepository.getTotalRevenue();
            analytics.put("totalRevenue", totalRevenue != null ? totalRevenue : 0.0);

            // Top 5 selling products (by quantity sold)
            List<Map<String, Object>> topSelling = orderItemRepository.getTopSellingProducts();
            analytics.put("topSellingProducts", topSelling.stream().limit(5).collect(Collectors.toList()));

            // Sales by category
            List<Map<String, Object>> salesByCategory = orderItemRepository.getSalesByCategory();
            analytics.put("salesByCategory", salesByCategory);

            // Monthly revenue for last 6 months
            List<Map<String, Object>> monthlyRevenue = orderRepository.getMonthlyRevenue();
            analytics.put("monthlyRevenue", monthlyRevenue);

        } else if (currentUser.getRole() == Role.MANAGER) {
            // Get orders count for manager's category
            long categoryOrders = orderItemRepository.countOrdersByCategory(currentUser.getCategoryAssigned());
            analytics.put("totalOrders", categoryOrders);

            // Get revenue for manager's category
            Double categoryRevenue = orderItemRepository.getRevenueByCategory(currentUser.getCategoryAssigned());
            analytics.put("totalRevenue", categoryRevenue != null ? categoryRevenue : 0.0);

            // Top selling products in manager's category
            List<Map<String, Object>> topSelling = orderItemRepository
                    .getTopSellingProductsByCategory(currentUser.getCategoryAssigned());
            analytics.put("topSellingProducts", topSelling.stream().limit(5).collect(Collectors.toList()));

            // Monthly revenue for manager's category
            List<Map<String, Object>> monthlyRevenue = orderRepository.getMonthlyRevenueByCategory(
                    currentUser.getCategoryAssigned().name()
            );
            analytics.put("monthlyRevenue", monthlyRevenue);
        }

        return analytics;
    }

    public Map<String, Long> getCategoryCount() {
        User currentUser = getCurrentUser();
        List<Product> products;

        // Get products based on role
        if (currentUser.getRole() == Role.ADMIN) {
            products = productRepository.findAll();
        } else if (currentUser.getRole() == Role.MANAGER) {
            if (currentUser.getCategoryAssigned() == null) {
                products = new ArrayList<>();
            } else {
                products = productRepository.findByCategory(currentUser.getCategoryAssigned());
            }
        } else {
            products = productRepository.findAll();
        }

        Map<String, Long> categoryCount = new HashMap<>();

        // For managers, only show their assigned category
        if (currentUser.getRole() == Role.MANAGER) {
            if (currentUser.getCategoryAssigned() != null) {
                long count = products.size();
                categoryCount.put(currentUser.getCategoryAssigned().name(), (long) count);
            }
        } else {
            // For admins, show all categories
            for (Category category : Category.values()) {
                long count = products.stream()
                        .filter(p -> p.getCategory() == category)
                        .count();
                categoryCount.put(category.name(), count);
            }
        }

        return categoryCount;
    }

    public List<Map<String, Object>> getProductQuantity() {
        User currentUser = getCurrentUser();
        List<Product> products;

        // Get products based on role
        if (currentUser.getRole() == Role.ADMIN) {
            products = productRepository.findAll();
        } else if (currentUser.getRole() == Role.MANAGER) {
            if (currentUser.getCategoryAssigned() == null) {
                products = new ArrayList<>();
            } else {
                products = productRepository.findByCategory(currentUser.getCategoryAssigned());
            }
        } else {
            products = productRepository.findAll();
        }

        return products.stream()
                .map(product -> {
                    Map<String, Object> data = new HashMap<>();
                    data.put("name", product.getName());
                    data.put("quantity", product.getQuantity());
                    data.put("category", product.getCategory().name());
                    return data;
                })
                .collect(Collectors.toList());
    }

    private User getCurrentUser() {
        var auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || auth.getName().equals("anonymousUser")) {
            throw new RuntimeException("User not authenticated");
        }

        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}