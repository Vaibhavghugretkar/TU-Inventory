package com.inventory.service;

import com.inventory.dto.LoginRequest;
import com.inventory.dto.RegisterRequest;
import com.inventory.entity.User;
import com.inventory.enums.Role;
import com.inventory.repository.UserRepository;
import com.inventory.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private EmailService emailService;

    public Map<String, Object> register(RegisterRequest request) {
        // Check if user already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        // Validate manager must have category assigned
        if (request.getRole() == Role.MANAGER && request.getCategoryAssigned() == null) {
            throw new RuntimeException("Manager must be assigned to a category");
        }

        // Create new user
        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setCategoryAssigned(request.getCategoryAssigned());

        // Auto-approve ADMIN and CUSTOMER, MANAGER needs approval
        if (request.getRole() == Role.ADMIN || request.getRole() == Role.CUSTOMER) {
            user.setIsApproved(true);
        } else if (request.getRole() == Role.MANAGER) {
            user.setIsApproved(false);

            // Send email to all admins about new manager registration
            List<User> admins = userRepository.findByRole(Role.ADMIN);
            for (User admin : admins) {
                emailService.sendManagerApprovalRequest(admin.getEmail(), user.getName(), user.getEmail(),
                        user.getCategoryAssigned().name());
            }
        }

        User savedUser = userRepository.save(user);

        // Generate JWT token only for approved users
        if (savedUser.getIsApproved()) {
            String token = jwtUtil.generateToken(savedUser.getEmail(), savedUser.getRole().name());

            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("user", getUserInfo(savedUser));

            return response;
        } else {
            // Manager pending approval
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Registration successful! Your account is pending admin approval.");
            response.put("pendingApproval", true);

            return response;
        }
    }

    public Map<String, Object> login(LoginRequest request) {
        // lookup user first
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // verify password manually (avoids potential mis‑configured
        // AuthenticationManager)
        System.out.println("===== LOGIN DEBUG =====");
        System.out.println("Email entered: " + request.getEmail());
        System.out.println("Password entered: " + request.getPassword());
        System.out.println("Password from DB: " + user.getPassword());
        System.out.println("Password match: " + passwordEncoder.matches(request.getPassword(), user.getPassword()));


        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        // Check if user is approved
        if (user.getIsApproved() == null || !user.getIsApproved()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Your account is pending admin approval"
            );
        }

        // Generate JWT token
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("user", getUserInfo(user));

        return response;
    }

    private Map<String, Object> getUserInfo(User user) {
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("id", user.getId());
        userInfo.put("name", user.getName());
        userInfo.put("email", user.getEmail());
        userInfo.put("role", user.getRole());
        userInfo.put("categoryAssigned", user.getCategoryAssigned());
        userInfo.put("isApproved", user.getIsApproved());
        return userInfo;
    }
}