/**
 * Common module for CodePulse Nexus.
 *
 * <p>This module contains shared code consumed by all backend microservices:
 * <ul>
 *   <li>{@link com.codepulse.nexus.common.dto.BaseEntity BaseEntity} — JPA mapped superclass with UUID key and audit columns</li>
 *   <li>{@link com.codepulse.nexus.common.dto.ApiResponse ApiResponse} / {@link com.codepulse.nexus.common.dto.ApiError ApiError} — standardised API response envelopes</li>
 *   <li>Exception hierarchy rooted at {@link com.codepulse.nexus.common.exception.BaseException BaseException} with {@link com.codepulse.nexus.common.exception.ErrorCode ErrorCode} identifiers</li>
 *   <li>{@link com.codepulse.nexus.common.dto.pagination.PageResponseDto PageResponseDto} — generic pagination wrapper</li>
 *   <li>{@link com.codepulse.nexus.common.audit.AuditorAwareImpl AuditorAwareImpl} — Spring Data JPA auditor wired to SecurityContext</li>
 *   <li>Utility classes — {@link com.codepulse.nexus.common.util.SecurityUtils SecurityUtils},
 *       {@link com.codepulse.nexus.common.util.DateTimeUtils DateTimeUtils},
 *       {@link com.codepulse.nexus.common.util.ValidationUtils ValidationUtils}</li>
 * </ul>
 *
 * <p>Each consuming service should either:
 * <ol>
 *   <li>Annotate its main class with {@code @SpringBootApplication(scanBasePackages = "com.codepulse.nexus")}, or</li>
 *   <li>Import specific config via {@code @Import}.</li>
 * </ol>
 */
package com.codepulse.nexus.common;
