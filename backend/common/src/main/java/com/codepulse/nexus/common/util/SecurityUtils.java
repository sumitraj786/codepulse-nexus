package com.codepulse.nexus.common.util;

import com.codepulse.nexus.common.dto.UserPrincipal;
import com.codepulse.nexus.common.exception.UnauthorizedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;
import java.util.UUID;

public final class SecurityUtils {

    private SecurityUtils() {}

    public static Optional<UserPrincipal> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()
                && authentication.getPrincipal() instanceof UserPrincipal principal) {
            return Optional.of(principal);
        }
        return Optional.empty();
    }

    public static Optional<UUID> getCurrentUserId() {
        return getCurrentUser().map(UserPrincipal::id);
    }

    public static UUID requireCurrentUserId() {
        return getCurrentUserId()
                .orElseThrow(() -> new UnauthorizedException("No authenticated user found"));
    }

    public static UserPrincipal requireCurrentUser() {
        return getCurrentUser()
                .orElseThrow(() -> new UnauthorizedException("No authenticated user found"));
    }

    public static boolean hasRole(String role) {
        return getCurrentUser()
                .map(user -> user.role().equalsIgnoreCase(role))
                .orElse(false);
    }

    public static boolean isCurrentUser(UUID userId) {
        return getCurrentUserId()
                .map(id -> id.equals(userId))
                .orElse(false);
    }
}
