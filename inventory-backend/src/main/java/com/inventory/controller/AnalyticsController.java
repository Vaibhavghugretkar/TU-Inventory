package com.inventory.controller;

import com.inventory.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "http://localhost:5173")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardAnalytics() {
        Map<String, Object> data = analyticsService.getDashboardAnalytics();

        return ResponseEntity.ok(data);
    }

    @GetMapping("/category-count")
    public ResponseEntity<Map<String, Long>> getCategoryCount() {
        Map<String, Long> data = analyticsService.getCategoryCount();
        return ResponseEntity.ok(data);
    }

    @GetMapping("/product-quantity")
    public ResponseEntity<List<Map<String, Object>>> getProductQuantity() {
        List<Map<String, Object>> data = analyticsService.getProductQuantity();
        return ResponseEntity.ok(data);
    }
}