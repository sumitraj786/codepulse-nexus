package com.codepulse.nexus.auth.service;

import com.codepulse.nexus.auth.dto.AuthResponse;
import com.codepulse.nexus.auth.dto.LoginRequest;
import com.codepulse.nexus.auth.dto.RefreshTokenRequest;
import com.codepulse.nexus.auth.dto.RegisterRequest;
import com.codepulse.nexus.auth.dto.UserProfileResponse;
import com.codepulse.nexus.auth.entity.RefreshToken;
import com.codepulse.nexus.auth.entity.User;
import com.codepulse.nexus.auth.entity.enums.UserRole;
import com.codepulse.nexus.auth.repository.RefreshTokenRepository;
import com.codepulse.nexus.auth.repository.UserRepository;
import com.codepulse.nexus.common.exception.DuplicateResourceException;
import com.codepulse.nexus.common.exception.ResourceNotFoundException;
import com.codepulse.nexus.common.exception.UnauthorizedException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public UserProfileResponse register(RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new DuplicateResourceException("User", "email", request.email());
        }

        User user = new User(
            request.email().trim().toLowerCase(),
            request.name().trim(),
            passwordEncoder.encode(request.password()),
            UserRole.DEVELOPER
        );

        user = userRepository.save(user);
        log.info("User registered: {} ({})", user.getEmail(), user.getId());
        return UserProfileResponse.from(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password");
        }

        if (!user.getIsActive()) {
            throw new UnauthorizedException("Account is deactivated");
        }

        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        String role = user.getRole().name();
        String accessToken = jwtService.generateAccessToken(user.getId(), user.getEmail(), role);
        String refreshToken = jwtService.generateRefreshToken(user.getId(), user.getEmail(), role);

        persistRefreshToken(user.getId(), refreshToken);

        log.info("User logged in: {}", user.getEmail());
        return AuthResponse.of(accessToken, refreshToken,
                jwtService.getAccessTokenExpirationMs(), UserProfileResponse.from(user));
    }

    @Transactional
    public AuthResponse refresh(RefreshTokenRequest request) {
        String rawToken = request.refreshToken();

        if (!jwtService.isTokenExpired(rawToken)) {
            String email = jwtService.extractEmail(rawToken);
            User user = userRepository.findByEmailIgnoreCase(email)
                    .orElseThrow(() -> new UnauthorizedException("User not found"));

            String hash = hashToken(rawToken);
            RefreshToken storedToken = refreshTokenRepository.findByTokenHash(hash)
                    .orElseThrow(() -> new UnauthorizedException("Refresh token not found"));

            if (storedToken.isRevoked()) {
                refreshTokenRepository.revokeAllByUserId(user.getId());
                throw new UnauthorizedException("Refresh token has been revoked");
            }

            if (storedToken.getExpiresAt().isBefore(Instant.now())) {
                throw new UnauthorizedException("Refresh token has expired");
            }

            storedToken.setRevoked(true);
            refreshTokenRepository.save(storedToken);

            String role = user.getRole().name();
            String newAccessToken = jwtService.generateAccessToken(user.getId(), user.getEmail(), role);
            String newRefreshToken = jwtService.generateRefreshToken(user.getId(), user.getEmail(), role);

            persistRefreshToken(user.getId(), newRefreshToken);

            return AuthResponse.of(newAccessToken, newRefreshToken,
                    jwtService.getAccessTokenExpirationMs(), UserProfileResponse.from(user));
        }

        throw new UnauthorizedException("Refresh token has expired");
    }

    @Transactional
    public void logout(UUID userId) {
        int revoked = refreshTokenRepository.revokeAllByUserId(userId);
        log.info("User logged out: {} ({} tokens revoked)", userId, revoked);
    }

    public UserProfileResponse getProfile(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        return UserProfileResponse.from(user);
    }

    private void persistRefreshToken(UUID userId, String token) {
        String hash = hashToken(token);
        RefreshToken refreshToken = new RefreshToken(
                userId, hash, Instant.now().plusMillis(jwtService.getRefreshTokenExpirationMs()));
        refreshTokenRepository.save(refreshToken);
    }

    private String hashToken(String token) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(token.getBytes());
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 not available", e);
        }
    }
}
