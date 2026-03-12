package com.inventory.repository;

import com.inventory.entity.User;
import com.inventory.enums.Category;
import com.inventory.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    List<User> findByRole(Role role);

    List<User> findByRoleAndCategoryAssigned(Role role, Category category);

    List<User> findByRoleAndIsApproved(Role role, Boolean isApproved);
}