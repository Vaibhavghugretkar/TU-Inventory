package com.inventory.service;

import com.inventory.dto.ProductRequest;
import com.inventory.entity.Product;
import com.inventory.entity.User;
import com.inventory.enums.Category;
import com.inventory.enums.Role;
import com.inventory.repository.ProductRepository;
import com.inventory.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private EmailService emailService;

    public List<Product> getAllProducts() {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() == Role.ADMIN) {
            return productRepository.findAll();
        }

        if (currentUser.getRole() == Role.MANAGER) {
            if (currentUser.getCategoryAssigned() == null) {
                throw new RuntimeException("Manager has no category assigned");
            }
            return productRepository.findByCategory(currentUser.getCategoryAssigned());
        }

        return productRepository.findAll();
    }

    public List<Product> getProductsByCategory(Category category) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() == Role.MANAGER) {
            if (!category.equals(currentUser.getCategoryAssigned())) {
                throw new RuntimeException("Access denied: You can only view products from your assigned category");
            }
        }

        return productRepository.findByCategory(category);
    }

    public Product createProduct(ProductRequest request, MultipartFile image) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() == Role.CUSTOMER) {
            throw new RuntimeException("Customers cannot create products");
        }

        if (currentUser.getRole() == Role.MANAGER) {
            if (!request.getCategory().equals(currentUser.getCategoryAssigned())) {
                throw new RuntimeException("You can only create products in your assigned category");
            }
        }

        Product product = new Product();
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setQuantity(request.getQuantity());
        product.setCategory(request.getCategory());

        // Handle image upload
        if (image != null && !image.isEmpty()) {
            String filename = fileStorageService.storeFile(image);
            product.setImageUrl(filename);
        }

        return productRepository.save(product);
    }

    public Product updateProduct(Long id, ProductRequest request, MultipartFile image) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() == Role.CUSTOMER) {
            throw new RuntimeException("Customers cannot update products");
        }

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        int oldQuantity = product.getQuantity();

        if (currentUser.getRole() == Role.MANAGER) {
            if (!product.getCategory().equals(currentUser.getCategoryAssigned())) {
                throw new RuntimeException("You can only update products in your assigned category");
            }
            if (!request.getCategory().equals(currentUser.getCategoryAssigned())) {
                throw new RuntimeException("You cannot change product to a different category");
            }
        }

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setQuantity(request.getQuantity());
        product.setCategory(request.getCategory());

        // Handle image upload
        if (image != null && !image.isEmpty()) {
            // Delete old image if exists
            if (product.getImageUrl() != null) {
                fileStorageService.deleteFile(product.getImageUrl());
            }
            String filename = fileStorageService.storeFile(image);
            product.setImageUrl(filename);
        }

        Product savedProduct = productRepository.save(product);

        // Check for low stock and send email if quantity decreased
        checkLowStockAndNotify(savedProduct, oldQuantity);

        return savedProduct;
    }

    public void deleteProduct(Long id) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() == Role.CUSTOMER) {
            throw new RuntimeException("Customers cannot delete products");
        }

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (currentUser.getRole() == Role.MANAGER) {
            if (!product.getCategory().equals(currentUser.getCategoryAssigned())) {
                throw new RuntimeException("You can only delete products in your assigned category");
            }
        }

        // Delete image if exists
        if (product.getImageUrl() != null) {
            fileStorageService.deleteFile(product.getImageUrl());
        }

        productRepository.deleteById(id);
    }

    public List<Product> getLowStockProducts() {
        User currentUser = getCurrentUser();
        List<Product> allProducts;

        // Filter based on role
        if (currentUser.getRole() == Role.ADMIN) {
            // Admin sees all low stock products
            allProducts = productRepository.findAll();
        } else if (currentUser.getRole() == Role.MANAGER) {
            // Manager sees only their category's low stock products
            if (currentUser.getCategoryAssigned() == null) {
                throw new RuntimeException("Manager has no category assigned");
            }
            allProducts = productRepository.findByCategory(currentUser.getCategoryAssigned());
        } else {
            // Customer sees no low stock alerts
            return new ArrayList<>();
        }

        // Filter for low stock (< 20)
        return allProducts.stream()
                .filter(p -> p.getQuantity() < 20)
                .collect(Collectors.toList());
    }

    private void checkLowStockAndNotify(Product product, int oldQuantity) {
        // Only send email if stock dropped below 20
        if (product.getQuantity() < 20 && oldQuantity >= 20) {
            // Find manager for THIS SPECIFIC category only
            List<User> managers = userRepository.findByRoleAndCategoryAssigned(Role.MANAGER, product.getCategory());

            // Send email to managers of this category only
            for (User manager : managers) {
                if (manager.getIsApproved()) {
                    emailService.sendLowStockAlert(
                            manager.getEmail(),
                            product.getName(),
                            product.getQuantity(),
                            product.getCategory().name()
                    );
                }
            }

            // Send email to all admins
            List<User> admins = userRepository.findByRole(Role.ADMIN);
            for (User admin : admins) {
                emailService.sendLowStockAlert(
                        admin.getEmail(),
                        product.getName(),
                        product.getQuantity(),
                        product.getCategory().name()
                );
            }
        }
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}