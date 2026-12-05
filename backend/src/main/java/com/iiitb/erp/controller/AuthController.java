package com.iiitb.erp.controller;

import com.iiitb.erp.dto.*;
import com.iiitb.erp.security.AuthenticatedUser;
import com.iiitb.erp.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping("/config")
    public ResponseEntity<AuthConfigResponse> getAuthConfig() {
        return ResponseEntity.ok(authService.getAuthConfig());
    }

    @PostMapping("/google")
    public ResponseEntity<AuthResponse> loginWithGoogle(@Valid @RequestBody GoogleLoginRequest request) {
        return ResponseEntity.ok(authService.loginWithGoogleIdToken(request.idToken()));
    }

    @PostMapping("/google/code")
    public ResponseEntity<AuthResponse> loginWithGoogleCode(
            @Valid @RequestBody GoogleCodeLoginRequest request) {
        return ResponseEntity.ok(
                authService.loginWithGoogleCode(request.code(), request.redirectUri()));
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getCurrentUser(
            @AuthenticationPrincipal AuthenticatedUser user) {
        return ResponseEntity.ok(authService.getCurrentUserProfile(user));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(
            @AuthenticationPrincipal AuthenticatedUser user) {
        authService.logout(user);
        return ResponseEntity.ok(Map.of("message", "Signed out successfully"));
    }
}
