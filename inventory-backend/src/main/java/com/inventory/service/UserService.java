package com.inventory.service;

import com.inventory.entity.User;
import com.inventory.enums.Role;
import com.inventory.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<User> getPendingManagers() {
        return userRepository.findByRoleAndIsApproved(Role.MANAGER, false);
    }

    public User approveManager(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != Role.MANAGER) {
            throw new RuntimeException("Only managers need approval");
        }

        user.setIsApproved(true);
        User approvedUser = userRepository.save(user);

        // Send approval email
        emailService.sendManagerApprovalNotification(
                approvedUser.getEmail(),
                approvedUser.getName(),
                true
        );

        return approvedUser;
    }

    public User disapproveManager(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != Role.MANAGER) {
            throw new RuntimeException("Only managers can be disapproved");
        }

        user.setIsApproved(false);
        User disapprovedUser = userRepository.save(user);

        // Send disapproval email
        emailService.sendManagerDisapprovalNotification(
                disapprovedUser.getEmail(),
                disapprovedUser.getName()
        );

        return disapprovedUser;
    }

    public void rejectManager(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != Role.MANAGER) {
            throw new RuntimeException("Only managers can be rejected");
        }

        // Send rejection email
        emailService.sendManagerApprovalNotification(
                user.getEmail(),
                user.getName(),
                false
        );

        // Delete the user
        userRepository.deleteById(userId);
    }
}