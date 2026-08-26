package com.codepulse.nexus.common.exception;

public class UnauthorizedException extends BaseException {

    public UnauthorizedException(String message) {
        super(message, ErrorCode.UNAUTHORIZED);
    }

    public UnauthorizedException() {
        super("Authentication is required to access this resource", ErrorCode.UNAUTHORIZED);
    }
}
