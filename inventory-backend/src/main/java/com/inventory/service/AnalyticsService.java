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
            products = productRepository.findByCategory(currentUser.getCategoryAssigned());
        } else {
            products = productRepository.findAll();
        }

        // Total products
        analytics.put("totalProducts", products.size());

        // Total inventory value
        BigDecimal totalValue = products.stream()
                .map(p ->BigDecimal.valueOf(p.getPrice()).multiply(new BigDecimal(p.getQuantity())))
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

        // Category distribution
        Map<String, Long> categoryDistribution = new HashMap<>();
        if (currentUser.getRole() == Role.ADMIN) {
            categoryDistribution = products.stream()
                    .collect(Collectors.groupingBy(
                            p -> p.getCategory().name(),
                            Collectors.counting()
                    ));
        } else if (currentUser.getRole() == Role.MANAGER) {
            categoryDistribution.put(currentUser.getCategoryAssigned().name(), (long) products.size());
        }
        analytics.put("categoryDistribution", categoryDistribution);

        // Top 5 products by value
        List<Map<String, Object>> topProducts = products.stream()
                .sorted((p1, p2) -> {
                    BigDecimal val1 = BigDecimal.valueOf(p1.getPrice()).multiply(new BigDecimal(p1.getQuantity()));

                    BigDecimal val2 =  BigDecimal.valueOf(p2.getPrice()).multiply(new BigDecimal(p2.getQuantity()));
                    return val2.compareTo(val1);
                })
                .limit(5)
                .map(p -> {
                    Map<String, Object> productData = new HashMap<>();
                    productData.put("name", p.getName());
                    productData.put("category", p.getCategory().name());
                    productData.put("quantity", p.getQuantity());
                    productData.put("price", p.getPrice());
                    productData.put("value",  BigDecimal.valueOf(p.getPrice()).multiply(new BigDecimal(p.getQuantity())));
                    return productData;
                })
                .collect(Collectors.toList());
        analytics.put("topProducts", topProducts);

        // Stock status distribution
        Map<String, Long> stockStatus = new HashMap<>();
        long inStock = products.stream().filter(p -> p.getQuantity() >= 50).count();
        long lowStock = products.stream().filter(p -> p.getQuantity() >= 20 && p.getQuantity() < 50).count();
        long outOfStock = products.stream().filter(p -> p.getQuantity() < 20).count();

        stockStatus.put("In Stock", inStock);
        stockStatus.put("Low Stock", lowStock);
        stockStatus.put("Critical", outOfStock);
        analytics.put("stockStatus", stockStatus);

        // Category-wise value (Admin only)
        if (currentUser.getRole() == Role.ADMIN) {
            Map<String, BigDecimal> categoryValue = products.stream()
                    .collect(Collectors.groupingBy(
                            p -> p.getCategory().name(),
                            Collectors.mapping(
                                    p ->  BigDecimal.valueOf(p.getPrice()).multiply(new BigDecimal(p.getQuantity())),
                                    Collectors.reducing(BigDecimal.ZERO, BigDecimal::add)
                            )
                    ));
            analytics.put("categoryValue", categoryValue);
        }

        // Price range distribution
        Map<String, Long> priceRanges = new HashMap<>();

        priceRanges.put("₹0-₹50",
                products.stream()
                        .filter(p -> p.getPrice() < 50)
                        .count());

        priceRanges.put("₹50-₹200",
                products.stream()
                        .filter(p -> p.getPrice() >= 50 && p.getPrice() < 200)
                        .count());

        priceRanges.put("₹200-₹500",
                products.stream()
                        .filter(p -> p.getPrice() >= 200 && p.getPrice() < 500)
                        .count());

        priceRanges.put("₹500+",
                products.stream()
                        .filter(p -> p.getPrice() >= 500)
                        .count());

        analytics.put("priceRanges", priceRanges);

        // Sales statistics
        long totalOrders = orderRepository.countPaidOrders();
        analytics.put("totalOrders", totalOrders);

        Double totalRevenue = orderRepository.getTotalRevenue();
        analytics.put("totalRevenue", totalRevenue != null ? totalRevenue : 0.0);

// Top selling products
        if (currentUser.getRole() == Role.ADMIN) {
            List<Map<String, Object>> topSelling = orderItemRepository.getTopSellingProducts();
            analytics.put("topSellingProducts", topSelling.stream().limit(5).collect(Collectors.toList()));

            List<Map<String, Object>> salesByCategory = orderItemRepository.getSalesByCategory();
            analytics.put("salesByCategory", salesByCategory);
        } else if (currentUser.getRole() == Role.MANAGER) {
            List<Map<String, Object>> categorySales = orderItemRepository.getSalesByCategoryForManager(currentUser.getCategoryAssigned());
            analytics.put("categorySales", categorySales);
        }

        return analytics;
    }

    public Map<String, Long> getCategoryCount() {
        List<Product> products = productRepository.findAll();

        Map<String, Long> categoryCount = new HashMap<>();
        for (Category category : Category.values()) {
            long count = products.stream()
                    .filter(p -> p.getCategory() == category)
                    .count();
            categoryCount.put(category.name(), count);
        }

        return categoryCount;
    }

    public List<Map<String, Object>> getProductQuantity() {
        List<Product> products = productRepository.findAll();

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
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }


}