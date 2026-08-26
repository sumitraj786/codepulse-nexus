package com.codepulse.nexus.common.audit;

public final class AuditConstants {

    private AuditConstants() {}

    public static final String SYSTEM_USER = "SYSTEM";
    public static final String ANONYMOUS_USER = "ANONYMOUS";

    public static final String ACTION_CREATE = "CREATE";
    public static final String ACTION_UPDATE = "UPDATE";
    public static final String ACTION_DELETE = "DELETE";
    public static final String ACTION_STATUS_CHANGE = "STATUS_CHANGE";
    public static final String ACTION_LOGIN = "LOGIN";
    public static final String ACTION_LOGOUT = "LOGOUT";
    public static final String ACTION_ASSIGN = "ASSIGN";
    public static final String ACTION_UNBLOCK = "UNBLOCK";

    public static final String FIELD_STATUS = "status";
    public static final String FIELD_ASSIGNEE = "assigneeId";
    public static final String FIELD_PRIORITY = "priority";
}
