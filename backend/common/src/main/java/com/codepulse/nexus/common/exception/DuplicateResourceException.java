package com.codepulse.nexus.common.exception;

public class DuplicateResourceException extends BaseException {

    public DuplicateResourceException(String entity, String field, String value) {
        super(entity + " already exists with " + field + ": " + value, ErrorCode.DUPLICATE_RESOURCE);
    }

    public DuplicateResourceException(String message) {
        super(message, ErrorCode.DUPLICATE_RESOURCE);
    }
}
