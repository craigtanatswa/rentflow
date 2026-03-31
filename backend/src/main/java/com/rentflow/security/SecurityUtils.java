package com.rentflow.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;

/**
 * Utility for accessing the authenticated principal from anywhere in the service layer.
 */
public final class SecurityUtils {

    private SecurityUtils() {}

    /**
     * Returns the email (username) of the currently authenticated user.
     *
     * @throws IllegalStateException if there is no authenticated user in the current context.
     */
    public static String getCurrentUserEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalStateException("No authenticated user in the current security context");
        }
        Object principal = authentication.getPrincipal();
        if (principal instanceof UserDetails userDetails) {
            return userDetails.getUsername();
        }
        return principal.toString();
    }
}
