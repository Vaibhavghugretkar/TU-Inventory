package com.inventory.dto;

import com.inventory.enums.Role;
import com.inventory.enums.Category;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthResponse {

    private String token;
    private String name;
    private String email;
    private Role role;
    private Category categoryAssigned;

}