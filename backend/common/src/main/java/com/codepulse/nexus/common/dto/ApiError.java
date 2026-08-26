package com.codepulse.nexus.common.dto;

import com.codepulse.nexus.common.exception.ErrorCode;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonInclude.Include;

import java.time.Instant;
import java.util.List;

@JsonInclude(Include.NON_NULL)
public record ApiError(
    int status,
    ErrorCode code,
    String message,
    String path,
    Instant timestamp,
    List<FieldError> fieldErrors
) {

    public ApiError(int status, ErrorCode code, String message, String path) {
        this(status, code, message, path, Instant.now(), null);
    }

    public record FieldError(String field, String message, String rejectedValue) {

        public FieldError(String field, String message) {
            this(field, message, null);
        }
    }
}
