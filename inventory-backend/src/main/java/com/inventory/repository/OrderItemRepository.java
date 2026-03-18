package com.inventory.repository;

import com.inventory.entity.OrderItem;
import com.inventory.enums.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    @Query("SELECT p.name as productName, SUM(oi.quantity) as totalSold " +
            "FROM OrderItem oi JOIN oi.product p JOIN oi.order o " +
            "WHERE o.paymentStatus = 'PAID' " +
            "GROUP BY p.id, p.name " +
            "ORDER BY totalSold DESC")
    List<Map<String, Object>> getTopSellingProducts();

    @Query("SELECT p.name as productName, SUM(oi.quantity) as totalSold " +
            "FROM OrderItem oi JOIN oi.product p JOIN oi.order o " +
            "WHERE o.paymentStatus = 'PAID' AND p.category = :category " +
            "GROUP BY p.id, p.name " +
            "ORDER BY totalSold DESC")
    List<Map<String, Object>> getTopSellingProductsByCategory(@Param("category") Category category);

    @Query("SELECT p.category as category, SUM(oi.quantity) as totalSold " +
            "FROM OrderItem oi JOIN oi.product p JOIN oi.order o " +
            "WHERE o.paymentStatus = 'PAID' " +
            "GROUP BY p.category")
    List<Map<String, Object>> getSalesByCategory();

    // ADD THIS METHOD - Manager's category-specific sales
    @Query("SELECT p.name as productName, SUM(oi.quantity) as totalSold, SUM(oi.totalPrice) as totalRevenue " +
            "FROM OrderItem oi JOIN oi.product p JOIN oi.order o " +
            "WHERE o.paymentStatus = 'PAID' AND p.category = :category " +
            "GROUP BY p.id, p.name")
    List<Map<String, Object>> getSalesByCategoryForManager(@Param("category") Category category);

    @Query("SELECT COUNT(DISTINCT o.id) " +
            "FROM OrderItem oi JOIN oi.product p JOIN oi.order o " +
            "WHERE o.paymentStatus = 'PAID' AND p.category = :category")
    long countOrdersByCategory(@Param("category") Category category);

    @Query("SELECT SUM(oi.totalPrice) " +
            "FROM OrderItem oi JOIN oi.product p JOIN oi.order o " +
            "WHERE o.paymentStatus = 'PAID' AND p.category = :category")
    Double getRevenueByCategory(@Param("category") Category category);
}