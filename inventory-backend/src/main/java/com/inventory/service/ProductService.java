package com.inventory.service;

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

import java.util.List;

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

    @Autowired
    private BarcodeService barcodeService;

    public List<Product> getAllProducts() {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() == Role.ADMIN) {
            return productRepository.findAll();
        } else if (currentUser.getRole() == Role.MANAGER) {
            return productRepository.findByCategory(currentUser.getCategoryAssigned());
        } else {
            return productRepository.findAll();
        }
    }

    public Product createProduct(Product product, MultipartFile imageFile) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() == Role.MANAGER) {
            product.setCategory(currentUser.getCategoryAssigned());
        }

        // Handle image upload
        if (imageFile != null && !imageFile.isEmpty()) {
            String imageUrl = fileStorageService.storeFile(imageFile);
            product.setImageUrl(imageUrl);
        }

        // Generate barcode
        String barcode = barcodeService.generateBarcode();
        product.setBarcode(barcode);

        Product savedProduct = productRepository.save(product);

        // Check if low stock and send alert
        if (savedProduct.getQuantity() < 20) {
            sendLowStockAlert(savedProduct);
        }

        return savedProduct;
    }

    public Product updateProduct(Long id, Product productDetails, MultipartFile imageFile) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        User currentUser = getCurrentUser();

        if (currentUser.getRole() == Role.MANAGER &&
                product.getCategory() != currentUser.getCategoryAssigned()) {
            throw new RuntimeException("You can only update products in your assigned category");
        }

        product.setName(productDetails.getName());
        product.setDescription(productDetails.getDescription());
        product.setPrice(productDetails.getPrice());

        int oldQuantity = product.getQuantity();
        product.setQuantity(productDetails.getQuantity());

        if (currentUser.getRole() == Role.ADMIN) {
            product.setCategory(productDetails.getCategory());
        }

        // Handle image upload
        if (imageFile != null && !imageFile.isEmpty()) {
            // Delete old image if exists
            if (product.getImageUrl() != null) {
                fileStorageService.deleteFile(product.getImageUrl());
            }
            String imageUrl = fileStorageService.storeFile(imageFile);
            product.setImageUrl(imageUrl);
        }

        Product updatedProduct = productRepository.save(product);

        // Check if low stock and send alert
        if (updatedProduct.getQuantity() < 20 && oldQuantity >= 20) {
            sendLowStockAlert(updatedProduct);
        }

        return updatedProduct;
    }

    // NEW METHOD: Restock product by barcode
    public Product restockByBarcode(String barcode, Integer additionalQuantity) {
        Product product = productRepository.findByBarcode(barcode)
                .orElseThrow(() -> new RuntimeException("Product not found with barcode: " + barcode));

        User currentUser = getCurrentUser();

        // Check permissions
        if (currentUser.getRole() == Role.MANAGER &&
                product.getCategory() != currentUser.getCategoryAssigned()) {
            throw new RuntimeException("You can only restock products in your assigned category");
        }

        // Add quantity
        product.setQuantity(product.getQuantity() + additionalQuantity);

        return productRepository.save(product);
    }

    // NEW METHOD: Get product by barcode
    public Product getProductByBarcode(String barcode) {
        return productRepository.findByBarcode(barcode)
                .orElseThrow(() -> new RuntimeException("Product not found with barcode: " + barcode));
    }

    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        User currentUser = getCurrentUser();

        if (currentUser.getRole() == Role.MANAGER &&
                product.getCategory() != currentUser.getCategoryAssigned()) {
            throw new RuntimeException("You can only delete products in your assigned category");
        }

        // Delete image if exists
        if (product.getImageUrl() != null) {
            fileStorageService.deleteFile(product.getImageUrl());
        }

        productRepository.deleteById(id);
    }

    public List<Product> getLowStockProducts() {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() == Role.ADMIN) {
            return productRepository.findByQuantityLessThan(20);
        } else if (currentUser.getRole() == Role.MANAGER) {
            return productRepository.findByCategoryAndQuantityLessThan(
                    currentUser.getCategoryAssigned(), 20);
        } else {
            return productRepository.findByQuantityLessThan(20);
        }
    }

    private void sendLowStockAlert(Product product) {

        List<User> admins = userRepository.findByRole(Role.ADMIN);

        for (User admin : admins) {

            emailService.sendLowStockAlert(
                    admin.getEmail(),
                    product.getName(),
                    product.getQuantity(),
                    product.getCategory().name()
            );
        }


        List<User> categoryManagers = userRepository.findByRoleAndCategoryAssigned(
                Role.MANAGER, product.getCategory()
        );

        for (User manager : categoryManagers) {

            if (Boolean.TRUE.equals(manager.getIsApproved())) {

                emailService.sendLowStockAlert(
                        manager.getEmail(),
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
