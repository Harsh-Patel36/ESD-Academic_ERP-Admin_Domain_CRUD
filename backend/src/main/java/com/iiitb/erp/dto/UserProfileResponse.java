package com.iiitb.erp.dto;

import com.iiitb.erp.entity.Role;

public record UserProfileResponse(
        String email,
        String name,
        String picture,
        Role role,
        String department,
        String title
) {}
