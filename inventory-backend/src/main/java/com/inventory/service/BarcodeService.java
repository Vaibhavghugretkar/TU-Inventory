package com.inventory.service;

import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
public class BarcodeService {

    private static final String BARCODE_PREFIX = "INV";
    private static final SecureRandom random = new SecureRandom();

    /**
     * Generates a unique barcode for a product
     * Format: INV-YYYYMMDD-XXXXXX (e.g., INV-20250109-AB12C3)
     */
    public String generateBarcode() {
        // Get current date in YYYYMMDD format
        String datePart = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));

        // Generate random alphanumeric string (6 characters)
        String randomPart = generateRandomString(6);

        // Combine to create barcode
        return String.format("%s-%s-%s", BARCODE_PREFIX, datePart, randomPart);
    }

    /**
     * Generates a barcode based on product ID (alternative method)
     * Format: BAR-XXXXXXXXXX (e.g., BAR-0000000123)
     */
    public String generateBarcodeFromId(Long productId) {
        return String.format("BAR-%010d", productId);
    }

    /**
     * Validates barcode format
     */
    public boolean isValidBarcode(String barcode) {
        if (barcode == null || barcode.isEmpty()) {
            return false;
        }

        // Check if it matches either format
        return barcode.matches("^INV-\\d{8}-[A-Z0-9]{6}$") ||
                barcode.matches("^BAR-\\d{10}$");
    }

    /**
     * Generates random alphanumeric string
     */
    private String generateRandomString(int length) {
        String characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder result = new StringBuilder(length);

        for (int i = 0; i < length; i++) {
            result.append(characters.charAt(random.nextInt(characters.length())));
        }

        return result.toString();
    }

    /**
     * Extracts product ID from BAR-format barcode
     */
    public Long extractProductIdFromBarcode(String barcode) {
        if (barcode != null && barcode.startsWith("BAR-")) {
            try {
                return Long.parseLong(barcode.substring(4));
            } catch (NumberFormatException e) {
                return null;
            }
        }
        return null;
    }
}