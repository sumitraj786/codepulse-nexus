package com.codepulse.nexus.common.exception;

public class ForbiddenException extends BaseException {

    public ForbiddenException(String message) {
        super(message, ErrorCode.FORBIDDEN);
    }

    public ForbiddenException() {
        super("You do not have permission to access this resource", ErrorCode.FORBIDDEN);
    }
}
