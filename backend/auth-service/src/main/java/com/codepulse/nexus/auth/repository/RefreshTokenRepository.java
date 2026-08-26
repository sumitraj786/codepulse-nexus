package com.codepulse.nexus.auth.repository;

import com.codepulse.nexus.auth.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, UUID> {

    Optional<RefreshToken> findByTokenHash(String tokenHash);

    @Query("SELECT COUNT(t) > 0 FROM RefreshToken t WHERE t.tokenHash = :hash AND t.revoked = false AND t.expiresAt > CURRENT_TIMESTAMP")
    boolean isValidToken(@Param("hash") String hash);

    @Modifying
    @Query("UPDATE RefreshToken t SET t.revoked = true WHERE t.userId = :userId AND t.revoked = false")
    int revokeAllByUserId(@Param("userId") UUID userId);

    @Modifying
    @Query("UPDATE RefreshToken t SET t.revoked = true WHERE t.id = :id")
    int revokeById(@Param("id") UUID id);
}
