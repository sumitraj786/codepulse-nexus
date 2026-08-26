package com.codepulse.nexus.common.constant;

public final class AppConstants {

    private AppConstants() {}

    public static final String APP_NAME = "CodePulse Nexus";
    public static final String API_VERSION = "v1";
    public static final String BASE_API_PATH = "/api/" + API_VERSION;

    public static final String DATE_PATTERN = "yyyy-MM-dd";
    public static final String DATETIME_PATTERN = "yyyy-MM-dd'T'HH:mm:ss'Z'";
    public static final String TIMEZONE_UTC = "UTC";

    public static final int DEFAULT_PAGE_SIZE = 20;
    public static final int MAX_PAGE_SIZE = 1000;

    public static final String HEADER_CORRELATION_ID = "X-Correlation-Id";
    public static final String HEADER_REQUEST_ID = "X-Request-Id";

    public static final String ROLE_ADMIN = "ADMIN";
    public static final String ROLE_MANAGER = "MANAGER";
    public static final String ROLE_DEVELOPER = "DEVELOPER";
    public static final String ROLE_VIEWER = "VIEWER";

    public static final class Regex {
        public static final String EMAIL = "^[A-Za-z0-9+_.-]+@(.+)$";
        public static final String UUID = "^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$";
        public static final String URL = "^(https?://)([\\w.-]+)+(:\\d+)?(/[\\w./%-]*)?$";

        private Regex() {}
    }
}
