package com.codepulse.nexus.common.dto;

import java.util.UUID;

public record UserPrincipal(
    UUID id,
    String email,
    String name,
    String role
) {}
