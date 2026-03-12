package com.inventory.repository;

import com.inventory.entity.Product;
import com.inventory.enums.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByCategory(Category category);
    
    @Query("SELECT p.category as category, COUNT(p) as count FROM Product p GROUP BY p.category")
    List<Map<String, Object>> countByCategory();
    
    @Query("SELECT p.name as name, p.quantity as quantity FROM Product p")
    List<Map<String, Object>> getProductQuantities();
}