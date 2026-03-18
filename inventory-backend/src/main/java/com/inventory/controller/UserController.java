package com.inventory.controller;

import com.inventory.entity.User;
import com.inventory.enums.Category;
import com.inventory.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://192.168.1.26:5173"
})
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllUsers() {
        try {
            List<User> users = userService.getAllUsers();
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/pending-managers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getPendingManagers() {
        try {
            List<User> managers = userService.getPendingManagers();
            return ResponseEntity.ok(managers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/approve/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> approveManager(@PathVariable Long userId, @RequestParam(required = false) String category) {
        try {
            User user;
            if (category != null && !category.isEmpty()) {
                user = userService.approveManagerWithCategory(userId, Category.valueOf(category));
            } else {
                user = userService.approveManager(userId);
            }
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/assign-category/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> assignCategory(@PathVariable Long userId, @RequestParam String category) {
        try {
            User user = userService.assignCategoryToManager(userId, Category.valueOf(category));
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/disapprove/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> disapproveManager(@PathVariable Long userId) {
        try {
            User user = userService.disapproveManager(userId);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/reject/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> rejectManager(@PathVariable Long userId) {
        try {
            userService.rejectManager(userId);
            return ResponseEntity.ok(Map.of("message", "Manager rejected successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}