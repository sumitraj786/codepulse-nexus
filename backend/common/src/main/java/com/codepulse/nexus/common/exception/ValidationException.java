package com.codepulse.nexus.common.exception;

import java.util.List;

public class ValidationException extends BaseException {

    private final transient List<FieldViolation> violations;

    public ValidationException(String message) {
        super(message, ErrorCode.VALIDATION_ERROR);
        this.violations = List.of();
    }

    public ValidationException(String message, List<FieldViolation> violations) {
        super(message, ErrorCode.VALIDATION_ERROR);
        this.violations = violations;
    }

    public List<FieldViolation> getViolations() {
        return violations;
    }

    public record FieldViolation(String field, String message, Object rejectedValue) {}
}
