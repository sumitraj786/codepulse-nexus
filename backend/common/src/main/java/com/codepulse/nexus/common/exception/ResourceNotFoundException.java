package com.codepulse.nexus.common.exception;

import java.util.UUID;

public class ResourceNotFoundException extends BaseException {

    public ResourceNotFoundException(String entity, UUID id) {
        super(entity + " not found with id: " + id, ErrorCode.RESOURCE_NOT_FOUND);
    }

    public ResourceNotFoundException(String entity, String field, String value) {
        super(entity + " not found with " + field + ": " + value, ErrorCode.RESOURCE_NOT_FOUND);
    }

    public ResourceNotFoundException(String message) {
        super(message, ErrorCode.RESOURCE_NOT_FOUND);
    }
}
