package com.codepulse.nexus.common.util;

import java.util.Collection;
import java.util.UUID;

public final class ValidationUtils {

    private ValidationUtils() {}

    public static void requireNonNull(Object value, String fieldName) {
        if (value == null) {
            throw new IllegalArgumentException(fieldName + " must not be null");
        }
    }

    public static void requireNotBlank(String value, String fieldName) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(fieldName + " must not be blank");
        }
    }

    public static void requirePositive(Number value, String fieldName) {
        if (value == null || value.longValue() <= 0) {
            throw new IllegalArgumentException(fieldName + " must be positive");
        }
    }

    public static void requireNotEmpty(Collection<?> collection, String fieldName) {
        if (collection == null || collection.isEmpty()) {
            throw new IllegalArgumentException(fieldName + " must not be empty");
        }
    }

    public static void requireMaxLength(String value, int max, String fieldName) {
        if (value != null && value.length() > max) {
            throw new IllegalArgumentException(
                    fieldName + " must not exceed " + max + " characters");
        }
    }

    public static void requireValidUuid(String value, String fieldName) {
        try {
            UUID.fromString(value);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException(fieldName + " must be a valid UUID");
        }
    }

    public static void requireRange(Number value, Number min, Number max, String fieldName) {
        if (value == null) return;
        double v = value.doubleValue();
        if (v < min.doubleValue() || v > max.doubleValue()) {
            throw new IllegalArgumentException(
                    fieldName + " must be between " + min + " and " + max);
        }
    }

    public static void requireDateOrder(java.time.LocalDate start, java.time.LocalDate end,
                                         String startField, String endField) {
        if (start != null && end != null && start.isAfter(end)) {
            throw new IllegalArgumentException(
                    startField + " must not be after " + endField);
        }
    }
}
