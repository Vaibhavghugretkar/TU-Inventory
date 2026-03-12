package com.inventory.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.inventory.enums.Category;
import com.inventory.enums.Role;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    @JsonIgnore  // ADD THIS - Don't send password in response
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Enumerated(EnumType.STRING)
    @Column(name = "category_assigned")
    private Category categoryAssigned;

    @Column(name = "is_approved")
    private Boolean isApproved = false;
}