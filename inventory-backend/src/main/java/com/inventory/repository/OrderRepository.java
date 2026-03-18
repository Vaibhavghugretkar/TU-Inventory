package com.inventory.repository;

import com.inventory.entity.Order;
import com.inventory.entity.User;
import com.inventory.enums.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserOrderByCreatedAtDesc(User user);

    Optional<Order> findByRazorpayOrderId(String razorpayOrderId);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.paymentStatus = 'PAID'")
    long countPaidOrders();

    @Query("SELECT SUM(o.totalAmount) FROM Order o WHERE o.paymentStatus = 'PAID'")
    Double getTotalRevenue();

    @Query(value = "SELECT TO_CHAR(o.created_at, 'Mon YYYY') as month, " +
            "SUM(o.total_amount) as revenue " +
            "FROM orders o " +
            "WHERE o.payment_status = 'PAID' " +
            "AND o.created_at >= CURRENT_DATE - INTERVAL '6 months' " +
            "GROUP BY TO_CHAR(o.created_at, 'YYYY-MM'), TO_CHAR(o.created_at, 'Mon YYYY') " +
            "ORDER BY TO_CHAR(o.created_at, 'YYYY-MM')",
            nativeQuery = true)
    List<Map<String, Object>> getMonthlyRevenue();

    @Query(value = "SELECT TO_CHAR(o.created_at, 'Mon YYYY') as month, " +
            "SUM(o.total_amount) as revenue " +
            "FROM orders o " +
            "JOIN order_items oi ON o.id = oi.order_id " +
            "JOIN products p ON oi.product_id = p.id " +
            "WHERE o.payment_status = 'PAID' " +
            "AND p.category = :category " +
            "AND o.created_at >= CURRENT_DATE - INTERVAL '6 months' " +
            "GROUP BY TO_CHAR(o.created_at, 'YYYY-MM'), TO_CHAR(o.created_at, 'Mon YYYY') " +
            "ORDER BY TO_CHAR(o.created_at, 'YYYY-MM')",
            nativeQuery = true)
    List<Map<String, Object>> getMonthlyRevenueByCategory(@Param("category") String category);}