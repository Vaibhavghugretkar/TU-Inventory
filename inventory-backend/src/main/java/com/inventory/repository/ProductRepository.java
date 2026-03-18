package com.inventory.repository;

import com.inventory.entity.Product;
import com.inventory.enums.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByCategory(Category category);

    List<Product> findByQuantityLessThan(Integer quantity);

    List<Product> findByCategoryAndQuantityLessThan(Category category, Integer quantity);

    // NEW: Find by barcode
    Optional<Product> findByBarcode(String barcode);

    // NEW: Check if barcode exists
    boolean existsByBarcode(String barcode);
}