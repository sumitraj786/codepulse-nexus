package com.codepulse.nexus.common.audit;

import java.util.Map;
import java.util.UUID;

public interface AuditEventPublisher {

    void publish(String action, String entityType, UUID entityId,
                 Map<String, Object> oldValue, Map<String, Object> newValue, UUID performedBy);
}
